// 一次性迁移脚本：把 public/images 下的中文图片名改为拼音，
// 并同步更新 src/data.js 中 realImg / cartoonImg 的路径生成逻辑。
// 依赖：pinyin-pro（devDependency）
//
// 用法：node scripts/rename-to-pinyin.mjs
// 幂等：重复运行不会破坏已转换的文件。

import fs from 'node:fs'
import path from 'node:path'
import { pinyin } from 'pinyin-pro'
import { allBirds } from '../src/data.js'

const ROOT = path.resolve(import.meta.dirname, '..')
const IMAGES_DIR = path.join(ROOT, 'public', 'images')
const DATA_PATH = path.join(ROOT, 'src', 'data.js')

// 中文 → 纯小写拼音 slug：ü 转 v（拼音输入惯例），去掉所有非字母数字字符
function toSlug(chinese) {
  const arr = pinyin(chinese, { toneType: 'none', type: 'array' })
  return arr
    .join('')
    .toLowerCase()
    .replace(/ü/g, 'v')
    .replace(/[^a-z0-9]/g, '')
}

// 旧（有 bug）的 slug：当时 ü 被直接删掉。用于定位已被错误重命名的文件
function toBrokenSlug(chinese) {
  const arr = pinyin(chinese, { toneType: 'none', type: 'array' })
  return arr.join('').toLowerCase().replace(/[^a-z0-9]/g, '')
}

// ---------- 1. 构造 鸟名 → 正确拼音 slug 映射（全局解决同音字冲突） ----------
const names = [...new Set(allBirds.map((b) => b.name))]
const slugMap = new Map() // 鸟名 → 最终 slug
const usedSlugs = new Set()
const collisions = []

for (const name of names) {
  let base = toSlug(name) || name
  let candidate = base
  let n = 2
  while (usedSlugs.has(candidate)) {
    candidate = `${base}${n}`
    n += 1
  }
  if (candidate !== base) collisions.push({ name, slug: candidate })
  usedSlugs.add(candidate)
  slugMap.set(name, candidate)
}

// ---------- 2. 为每只鸟定位当前磁盘上的图片文件，计算重命名映射 ----------
const renameMap = new Map() // 当前文件名 → 目标文件名
const targetSet = new Set()
const onDisk = new Set(fs.readdirSync(IMAGES_DIR))

function pickExisting(candidates) {
  for (const c of candidates) if (onDisk.has(c)) return c
  return null
}

for (const name of names) {
  const slug = slugMap.get(name)
  const broken = toBrokenSlug(name)
  for (const suffix of ['', '_cartoon']) {
    const target = `${slug}${suffix}.webp`
    // 候选源：已是正确名 / 旧错误名 / 原始中文名
    const source = pickExisting([
      target,
      `${broken}${suffix}.webp`,
      `${name}${suffix}.webp`,
    ])
    if (!source) continue // 这只鸟没放图，跳过
    if (source === target) continue // 已是目标名
    if (targetSet.has(target)) {
      throw new Error(`目标文件名冲突：${target}（来自 ${source}）`)
    }
    targetSet.add(target)
    renameMap.set(source, target)
  }
}

// ---------- 3. 安全重命名：先全部改成临时名，再改成目标名，避免循环覆盖 ----------
const tempPairs = []
for (const [source, target] of renameMap) {
  const tmp = `.tmp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}_${target}`
  fs.renameSync(path.join(IMAGES_DIR, source), path.join(IMAGES_DIR, tmp))
  tempPairs.push([tmp, target])
}
for (const [tmp, target] of tempPairs) {
  fs.renameSync(path.join(IMAGES_DIR, tmp), path.join(IMAGES_DIR, target))
}

// ---------- 4. 改写 src/data.js ----------
let data = fs.readFileSync(DATA_PATH, 'utf8')
const EOL = /\r\n/.test(data) ? '\r\n' : '\n'

const slugLines = names
  .map((name) => `  ${JSON.stringify(name)}: ${JSON.stringify(slugMap.get(name))},`)
  .join(EOL)

// 注意：以下字符串用单引号，避免 ${...} 被模板字符串插值
const slugBlockLines = [
  '// 鸟名 → 拼音文件名映射（GitHub Pages 对中文 URL 兼容差，统一用拼音命名）',
  'const BIRD_SLUG = {',
  slugLines,
  '}',
  'const slugOf = (name) => BIRD_SLUG[name] ?? name',
  'const realImageOf = (name) => `/images/${slugOf(name)}.webp`',
  'const cartoonImageOf = (name) => `/images/${slugOf(name)}_cartoon.webp`',
]
const slugBlock = slugBlockLines.join(EOL)

// 匹配原路径生成块（对行尾 \r?\n 与模板内容不敏感，\x60 为反引号）
const helperRe =
  /\/\/ 实拍图统一按中文名存放[^\n]*\r?\nconst realImageOf = \(name\) => \x60[^\x60]*\x60\r?\n\/\/ 手绘图统一按中文名存放[^\n]*\r?\nconst cartoonImageOf = \(name\) => \x60[^\x60]*\x60/

if (data.includes('const BIRD_SLUG')) {
  // 幂等：只更新映射表内容
  data = data.replace(
    /const BIRD_SLUG = \{[\s\S]*?\r?\n\}/,
    `const BIRD_SLUG = {${EOL}${slugLines}${EOL}}`,
  )
} else if (helperRe.test(data)) {
  data = data.replace(helperRe, slugBlock)
} else {
  throw new Error('未在 data.js 中找到路径生成代码块，已中止（文件重命名已完成）')
}

// additionalBirds 里行内拼接的手绘图路径，统一走 cartoonImageOf（幂等：已是函数调用则不变）
data = data.replace(
  "cartoonImg: `/images/${name}_cartoon.webp`,",
  'cartoonImg: cartoonImageOf(name),',
)

fs.writeFileSync(DATA_PATH, data, 'utf8')

// ---------- 5. 报告 ----------
console.log(`\n重命名文件数：${renameMap.size}`)
console.log(`鸟名 slug 映射数：${slugMap.size}，同音字冲突 ${collisions.length} 处`)
if (collisions.length) {
  console.log('冲突处理（加数字后缀）：')
  for (const c of collisions) console.log(`  ${c.name} → ${c.slug}`)
}
console.log('\n--- 鸟名 → slug 映射表 ---')
for (const [name, slug] of slugMap) console.log(`  ${name.padEnd(8)} → ${slug}`)
