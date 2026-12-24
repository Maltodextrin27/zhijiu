import { useCallback, useEffect, useRef, useState } from 'react'
import { levelsData, allBirds, quizBirdsByLevel, BIRD_SLUG } from './data.js'
import {
  addUserImages,
  compressImageToDataUrl,
  deleteUserImage,
  getAllUserImages,
  getBirdUserImages,
  isMemoryMode,
  replaceAllUserImages,
  updateUserImage,
} from './userBirdImageDB.js'

// 图鉴数据源 = 10 种关卡鸟 + 109 种名录鸟（共 119 种）
const ALL_BIRDS = allBirds
const TOTAL_BIRDS = ALL_BIRDS.length
const ALL_BIRD_IDS = new Set(ALL_BIRDS.map((bird) => bird.id))

// 图鉴进度持久化：{ unlocked: string[], passedBeginner: boolean, passedAdvanced: boolean }
const STORAGE_KEY = 'zhijiu.progress.v1'

// 启动时读取本地进度；过滤已不存在的鸟 id，数据损坏或读取失败时回退为初始状态
function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { unlocked: new Set(), passedBeginner: false, passedAdvanced: false }
    const parsed = JSON.parse(raw)
    const ids = Array.isArray(parsed.unlocked) ? parsed.unlocked : []
    return {
      unlocked: new Set(ids.filter((id) => ALL_BIRD_IDS.has(id))),
      passedBeginner: parsed.passedBeginner === true,
      passedAdvanced: parsed.passedAdvanced === true,
    }
  } catch {
    return { unlocked: new Set(), passedBeginner: false, passedAdvanced: false }
  }
}

const QUESTIONS_PER_LEVEL = 10
const PASS_THRESHOLD = 5 // 答对 ≥5 视为通过入门挑战，解锁进阶
const NEW_BIRD_QUOTA = 4 // 每局优先从未点亮鸟中抽出的题数（保底预习新鸟）
const MIN_IMAGE_QUESTIONS = 2 // 每局尽量保留的图片题数量
// 关卡元信息。levelsData 里只有入门/进阶，大师关卡在这里补齐，避免 sessionLevel 为 undefined
const LEVELS_BY_ID = {
  ...Object.fromEntries(levelsData.map((l) => [l.id, l])),
  master: { id: 'master', title: '大师挑战' },
}

// 关卡 → 可出题的鸟（完全按图鉴的 level 标签划分）。大师关卡暂无补题时回退到进阶池
const LEVEL_POOLS = quizBirdsByLevel

function getLevelBirds(levelId) {
  const pool = LEVEL_POOLS[levelId]
  if (pool?.length) return pool
  if (levelId === 'master') return LEVEL_POOLS.advanced ?? []
  return []
}

// Fisher–Yates 洗牌（原地修改并返回，便于链式组合）
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function toQuestion(question, bird) {
  return { ...question, birdId: bird.id, birdName: bird.name, bird }
}

// category 中文名（与图鉴页 CAT_LABELS 一致）
const CATEGORY_LABEL = {
  city: '城市林地',
  water: '水边湿地',
  forest: '林地山野',
  raptor: '猛禽夜行',
}

// 渐进式提示：第一层=分类提示，第二层=核心特征
// 保留 extractHint 供旧 hint 字段复用（向后兼容）
function extractHint(features) {
  if (!features) return ''
  const trimmed = features.trim()
  const cutAt = trimmed.search(/[。，,；;]/)
  const firstClause = cutAt > 0 ? trimmed.slice(0, cutAt) : trimmed
  return firstClause.length > 30 ? firstClause.slice(0, 30) : firstClause
}

function buildHints(correctBird) {
  const cat = CATEGORY_LABEL[correctBird.category] ?? ''
  const first = cat ? `提示 1：这是一种生活在【${cat}】的鸟类。` : null
  const feat = extractHint(correctBird.features)
  const second = feat ? `提示 2：仔细观察它的特征——${feat}。` : null
  return [first, second].filter(Boolean)
}

// 自动生成「看图识鸟」题：根据关卡难度挑选干扰项
//   - 入门难度：从全局鸟池里抽，跨分类帮助新手建立区分度
//   - 进阶/大师难度：优先从与 correctBird 同 category 的鸟池抽
//     （同分类不足 3 只时降级为全局池，避免出现 4 选 3 或 4 选 2）
function generateImageQuestion(correctBird, levelId, poolBirds = ALL_BIRDS) {
  const hasRealImg = (b) => b.realImg && !b.realImg.includes('placeholder')
  // 所有候选必须有实拍图
  const withImg = poolBirds.filter(hasRealImg)

  const sameCategory = withImg.filter(
    (b) => b.category === correctBird.category && b.name !== correctBird.name,
  )

  let candidatePool
  if (levelId === 'beginner') {
    // 入门允许跨分类
    candidatePool = withImg.filter((b) => b.name !== correctBird.name)
  } else if (sameCategory.length >= 3) {
    // 进阶/大师：同分类池够 3 只就严格限定
    candidatePool = sameCategory
  } else {
    // 同分类不足 3 只，降级回全局池，避免选项数不够
    candidatePool = withImg.filter((b) => b.name !== correctBird.name)
  }

  const others = shuffle(candidatePool).slice(0, 3)
  const options = [correctBird, ...others]
  const idxs = shuffle([0, 1, 2, 3])
  const shuffled = idxs.map((i) => options[i])
  const answerIndex = shuffled.findIndex((b) => b.name === correctBird.name)
  const letter = 'ABCD'[answerIndex] ?? ''
  return {
    id: `auto-image-${correctBird.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: 'image',
    question: `下面哪一只是 ${correctBird.name}？`,
    hints: buildHints(correctBird),
    hint: extractHint(correctBird.features), // 向后兼容
    options: shuffled.map((b) => b.name),
    optionImages: shuffled.map((b) => b.realImg),
    answerIndex,
    explanation: `正确答案是 ${letter}（${correctBird.name}）。请仔细观察它的形态特征。`,
    birdId: correctBird.id,
    birdName: correctBird.name,
    bird: correctBird,
  }
}

// 新老结合抽题：
//   1. 只出有题目的鸟（questions.length > 0）或有实拍图的鸟（可自动生成图片题）；
//   2. 按通关记录分为「未点亮（新鸟）」与「已点亮（复习）」；
//   3. 新用户（unlocked 为空）前 5 题强制为自动生成的入门图片题；
//      非新用户抽中带实拍图的鸟时有 50% 概率替换为图片题；
//   4. 其余名额继续走原有文字/题库抽题逻辑；
//   5. 尽量保留 MIN_IMAGE_QUESTIONS 道图片题；
//   6. 最终整体打乱（但新用户前 5 道图片题固定在前面）。
const NEWBIRD_IMAGE_FRONTLOAD = 5
function buildSessionQuestions(levelId, unlocked) {
  const levelBirds = getLevelBirds(levelId)
  const isNewUser = unlocked.size === 0
  // 与答题池保持同一数据源（quizBirdsByLevel），不混入旧的 levelsData 关卡数组
  const beginners = quizBirdsByLevel.beginner ?? []

  // 阶段顺序：beginner=0 < advanced=1 < master=2（用于判定"低阶段"补偿池）
  const STAGE_ORDER = { beginner: 0, advanced: 1, master: 2 }
  const currentStage = STAGE_ORDER[levelId] ?? 2
  // 补偿池：所有低于当前阶段、且尚未解锁、且有题库的鸟
  const compensationPool = shuffle(
    Object.entries(quizBirdsByLevel)
      .filter(([k]) => (STAGE_ORDER[k] ?? 0) < currentStage)
      .flatMap(([, birds]) => birds)
      .filter((bird) => !unlocked.has(bird.id)),
  )

  // 自动生成图片题候选：有实拍图即可
  const hasRealImg = (b) => b.realImg && !b.realImg.includes('placeholder')
  const imageCandidates = levelBirds.filter(hasRealImg)

  const questionsOnly = levelBirds.filter((bird) => bird.questions.length > 0)
  if (questionsOnly.length === 0 && imageCandidates.length === 0) return []

  const coreFresh = shuffle(questionsOnly.filter((bird) => !unlocked.has(bird.id)))
  const reviewed = shuffle(questionsOnly.filter((bird) => unlocked.has(bird.id)))

  const picked = []
  const usedIds = new Set()
  const usedBirdNames = new Set()
  const push = (question) => {
    if (picked.length >= QUESTIONS_PER_LEVEL) return
    if (question.id && usedIds.has(question.id)) return
    // 同一局同一只鸟只出一次：自带题与自动图片题共用这一套判重
    if (question.birdName && usedBirdNames.has(question.birdName)) return
    picked.push(question)
    usedIds.add(question.id)
    if (question.birdName) usedBirdNames.add(question.birdName)
  }

  // 自动图片题补位排序：优先已经出现过的分类，其次其它分类
  // （同难度已由 levelBirds = quizBirdsByLevel[levelId] 保证）
  const preferredFirst = (list) => {
    const categories = new Set(
      picked.map((question) => question.bird?.category).filter(Boolean),
    )
    const same = []
    const rest = []
    list.forEach((bird) => {
      if (categories.has(bird.category)) same.push(bird)
      else rest.push(bird)
    })
    return [...shuffle(same), ...shuffle(rest)]
  }

  if (isNewUser) {
    // 新手保护：前 5 题强制为自动生成的图片题，限定在入门鸟池
    const pool = beginners.filter(hasRealImg)
    const pickCount = Math.min(NEWBIRD_IMAGE_FRONTLOAD, pool.length)
    for (const bird of shuffle(pool).slice(0, pickCount)) {
      push(generateImageQuestion(bird, levelId))
    }
  }

  // ---- 保底出新鸟（拆分核心池 / 补偿池） ----
  // NEW_BIRD_QUOTA = 4：核心池抽 N-1=3 只，补偿池抽 1 只
  // 补偿池空时，名额自动归还核心池
  let coreQuota = NEW_BIRD_QUOTA - 1 // 3
  let compQuota = 1
  if (compensationPool.length === 0) {
    coreQuota += compQuota
    compQuota = 0
  }

  // 1. 补偿池：低阶段未解锁鸟（冲刺大师时顺手点亮入门/进阶漏掉的鸟）
  if (!isNewUser && compQuota > 0) {
    for (const bird of compensationPool
      .filter((b) => !usedBirdNames.has(b.name))
      .slice(0, compQuota)) {
      if (picked.length >= QUESTIONS_PER_LEVEL) break
      // 补偿池鸟优先走自带题库（若有），否则自动图片题兜底
      if (bird.questions?.length > 0 && Math.random() < 0.5) {
        push(toQuestion(shuffle([...bird.questions])[0], bird))
      } else if (hasRealImg(bird)) {
        push(generateImageQuestion(bird, levelId))
      } else if (bird.questions?.length > 0) {
        push(toQuestion(shuffle([...bird.questions])[0], bird))
      }
    }
  }

  // 2. 核心池：当前阶段未解锁鸟（主力）
  if (!isNewUser) {
    for (const bird of coreFresh
      .filter((b) => !usedBirdNames.has(b.name))
      .slice(0, coreQuota)) {
      if (picked.length >= QUESTIONS_PER_LEVEL) break
      // 有实拍图则 50% 概率替换成自动图片题
      if (hasRealImg(bird) && Math.random() < 0.5) {
        push(generateImageQuestion(bird, levelId))
      } else {
        push(toQuestion(shuffle([...bird.questions])[0], bird))
      }
    }
  }

  // 复习：已点亮鸟优先，其次用核心池剩余未解锁鸟兜底
  const fillFrom = (list) => {
    for (const q of shuffle(list)) {
      if (picked.length >= QUESTIONS_PER_LEVEL) return
      const bird = levelBirds.find((b) => b.id === q.birdId)
      if (!isNewUser && bird && hasRealImg(bird) && Math.random() < 0.5) {
        push(generateImageQuestion(bird, levelId))
      } else {
        push(q)
      }
    }
  }
  fillFrom(reviewed.flatMap((bird) => bird.questions.map((q) => toQuestion(q, bird))))
  fillFrom(coreFresh.flatMap((bird) => bird.questions.map((q) => toQuestion(q, bird))))

  // 仍有空位：用自动图片题兜底（同分类优先）
  while (picked.length < QUESTIONS_PER_LEVEL && imageCandidates.length >= 4) {
    const remaining = imageCandidates.filter((b) => !usedBirdNames.has(b.name))
    if (remaining.length === 0) break
    const bird = preferredFirst(remaining)[0]
    push(generateImageQuestion(bird, levelId))
  }

  // 图片题保底：名额不足时，替换已选中的非图片题
  let imageCount = picked.filter((q) => q.optionImages).length
  if (imageCount < MIN_IMAGE_QUESTIONS && imageCandidates.length >= 4) {
    const spareImages = preferredFirst(
      imageCandidates.filter((b) => !usedBirdNames.has(b.name)),
    ).map((b) => generateImageQuestion(b, levelId))
    for (const imageQuestion of spareImages) {
      if (imageCount >= MIN_IMAGE_QUESTIONS) break
      const target = [...picked].reverse().find((q) => !q.optionImages)
      if (!target) break
      const idx = picked.indexOf(target)
      picked[idx] = imageQuestion
      usedIds.delete(target.id)
      usedIds.add(imageQuestion.id)
      usedBirdNames.delete(target.birdName)
      usedBirdNames.add(imageQuestion.birdName)
      imageCount += 1
    }
  }

  // 新手前 5 题固定顺序，其余打乱
  if (isNewUser) {
    const front = picked.slice(0, NEWBIRD_IMAGE_FRONTLOAD)
    const rest = picked.slice(NEWBIRD_IMAGE_FRONTLOAD)
    return [...front, ...shuffle(rest)]
  }
  return shuffle(picked)
}

const QUESTION_TYPE_LABELS = {
  sound: '听声辨鸟',
  appearance: '看形识鸟',
  behavior: '行为特征',
  habitat: '栖息环境',
  composite: '复合情境',
  image: '看图识鸟',
}

// public 下的图片需带上 Vite base（子路径部署时自动添加对应前缀）
// 同时对文件名（最后一个 / 之后的部分）做 encodeURIComponent，
// 防止线上服务器不认中文 / 特殊字符路径。只编码文件名，不编码 / 或扩展名。
function assetUrl(path) {
  const cleanPath = path.replace(/^\//, '')
  const lastSlash = cleanPath.lastIndexOf('/')
  if (lastSlash === -1) {
    return `${import.meta.env.BASE_URL}${encodeURIComponent(cleanPath)}`
  }
  const dir = cleanPath.slice(0, lastSlash + 1)
  const file = cleanPath.slice(lastSlash + 1)
  return `${import.meta.env.BASE_URL}${dir}${encodeURIComponent(file)}`
}
const BIRDS_BY_NAME = new Map(ALL_BIRDS.map((bird) => [bird.name, bird]))

// 图片回退链：优先 prefer → 备用 → 失败占位卡
// 加载态用骨架屏占位，加载完成淡入；单张图失败自动重试 2 次（延迟 1s，带随机参数绕过缓存），
// 重试耗尽才切换到下一候选；所有候选都失败或 10 秒未完成则显示提示文案
const IMAGE_TIMEOUT_MS = 10000
const MAX_RETRY = 2
const RETRY_DELAY_MS = 1000

function BirdImage({
  bird,
  prefer = 'cartoon',
  alt,
  className = '',
  fetchPriority,
  loading = 'lazy',
  formImageUrl,
  fit = 'cover',
}) {
  // 候选顺序：形态图 → 基础实拍图 → 基础手绘图，逐级回退
  // （形态图缺失/加载失败时绝不能吞掉基础图）
  let ordered
  if (formImageUrl) {
    const formCartoonUrl = formImageUrl.replace(/\.webp$/, '_cartoon.webp')
    ordered =
      prefer === 'cartoon'
        ? [formCartoonUrl, formImageUrl, bird?.realImg, bird?.cartoonImg]
        : [formImageUrl, bird?.realImg, bird?.cartoonImg]
  } else {
    ordered =
      prefer === 'real'
        ? [bird?.realImg, bird?.cartoonImg]
        : [bird?.cartoonImg, bird?.realImg]
  }
  // 去重且剔除空值，保证 src 一定有值（没有值就直接走占位卡，不进入 loading）
  const candidates = [...new Set(ordered.filter(Boolean))]
  const chainKey = formImageUrl
    ? `${bird?.name ?? ''}|${prefer}|form:${formImageUrl}`
    : `${bird?.name ?? ''}|${prefer}`
  // candidate：当前在回退链中的下标；retry：当前候选已重试次数；ts：重试时的时间戳（用于绕过缓存）
  const [progress, setProgress] = useState({
    key: chainKey,
    candidate: 0,
    retry: 0,
    ts: 0,
  })
  const cur = progress.key === chainKey ? progress : { candidate: 0, retry: 0, ts: 0 }
  const failedCount = cur.candidate
  const retryCount = cur.retry
  const retryTs = cur.ts
  const src = candidates[failedCount]
  // 是否已经把所有候选路径都试过一遍（网络失败 / 404）
  const exhausted = !src || failedCount >= candidates.length
  const srcKey = `${chainKey}|${failedCount}|${retryCount}`

  const wrapRef = useRef(null)
  const retryTimerRef = useRef(null)
  const [loaded, setLoaded] = useState(false)
  const [timedOut, setTimedOut] = useState(false)
  const [visible, setVisible] = useState(false)

  // 换图 / 换候选路径 / 重试时重置加载状态，并清掉未触发的重试
  useEffect(() => {
    setLoaded(false)
    setTimedOut(false)
    if (retryTimerRef.current) {
      clearTimeout(retryTimerRef.current)
      retryTimerRef.current = null
    }
  }, [srcKey])

  // 进入视口后才开始计时，避免懒加载的下方图片被误判为超时
  useEffect(() => {
    const el = wrapRef.current
    if (!el) return undefined
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return undefined
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setVisible(true)
        observer.disconnect()
      }
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (loaded || exhausted || !visible) return undefined
    const timer = setTimeout(() => setTimedOut(true), IMAGE_TIMEOUT_MS)
    return () => clearTimeout(timer)
  }, [loaded, exhausted, visible, srcKey])

  // 组件卸载时清掉重试定时器
  useEffect(() => {
    return () => {
      if (retryTimerRef.current) clearTimeout(retryTimerRef.current)
    }
  }, [])

  const handleError = () => {
    if (retryCount < MAX_RETRY) {
      // 延迟 1s 后重试：更新 retry 计数与时间戳 → src 带上随机参数 → 浏览器重新请求并绕过缓存
      retryTimerRef.current = setTimeout(() => {
        setProgress((p) =>
          p.key === chainKey ? { ...p, retry: p.retry + 1, ts: Date.now() } : p,
        )
      }, RETRY_DELAY_MS)
      return
    }
    // 重试次数用尽，切换到下一个候选，重试计数归零
    setProgress((p) =>
      p.key === chainKey ? { ...p, candidate: p.candidate + 1, retry: 0 } : p,
    )
  }

  const handleLoad = () => {
    if (retryTimerRef.current) {
      clearTimeout(retryTimerRef.current)
      retryTimerRef.current = null
    }
    setLoaded(true)
  }

  const failureCard = (
    <div
      className={`flex flex-col items-center justify-center gap-2 px-2 text-center ${className}`}
      style={{ backgroundColor: '#eef5f1' }}
    >
      <BirdIcon className="h-10 w-10 text-leaf-500/40" />
      <span className="text-[10px] leading-[1.5] text-leaf-700/45">
        图片暂不可用
      </span>
    </div>
  )

  // 没有任何路径可用，或所有候选都失败
  if (exhausted) return failureCard

  // 重试时附加 query 参数，强制浏览器重新请求并绕过缓存
  const baseSrc = assetUrl(src)
  const imgSrc =
    retryCount > 0
      ? `${baseSrc}?retry=${retryCount}&t=${retryTs}`
      : baseSrc

  return (
    <div ref={wrapRef} className={`relative overflow-hidden ${className}`}>
      {/* 骨架屏：图片未加载完成前占据空间，防止页面塌陷 */}
      {!loaded && <div className="absolute inset-0 animate-pulse bg-[#e8f0ec]" />}

      <img
        key={srcKey}
        src={imgSrc}
        alt={alt ?? bird?.name ?? ''}
        loading={loading}
        decoding="async"
        fetchPriority={fetchPriority}
        className={`h-full w-full ${fit === 'contain' ? 'object-contain' : 'object-cover'} transition-opacity duration-500 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
        onLoad={handleLoad}
        onError={handleError}
      />

      {/* 超时兜底：图片仍未加载完成时给出可读提示 */}
      {timedOut && !loaded && (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-2 text-center"
          style={{ backgroundColor: 'rgba(238,245,241,0.95)' }}
        >
          <BirdIcon className="h-10 w-10 text-leaf-500/40" />
          <span className="text-[10px] leading-[1.5] text-leaf-700/45">
            图片暂不可用
          </span>
        </div>
      )}
    </div>
  )
}

function BirdIcon({ className = '' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M15.5 5.2c1.9 0 3.2 1.4 3.2 3.1 0 .6-.2 1.2-.5 1.7" />
      <path d="M15.5 5.2c-1 0-1.9.5-2.5 1.3-.7.9-1 2.1-.9 3.2.1 1.3.7 2.4 1.7 3.3" />
      <path d="M9.6 17.4c-.4 1-.6 2-1.6 2.6-.6.4-1.4.4-2 .1" />
      <path d="M9.6 17.4c-.7-1.3-1-2.8-.8-4.3.2-1.3.8-2.4 1.7-3.3 1.5-1.4 3.3-1.6 5-1.3" />
      <path d="M12.4 13.6c.9 1.6 2.4 2.7 4.2 3.1" />
      <path d="M19.6 10.6c0-.4.2-.7.6-.9.3-.2.7-.2 1 0" />
    </svg>
  )
}

function RefreshIcon({ className = '' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M20 11a8 8 0 0 0-14.8-3" />
      <path d="M4 4v4h4" />
      <path d="M4 13a8 8 0 0 0 14.8 3" />
      <path d="M20 20v-4h-4" />
    </svg>
  )
}

function ArrowLeftIcon({ className = '' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M15 5l-7 7 7 7" />
    </svg>
  )
}

function CloseIcon({ className = '' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}

function SwitchIcon({ className = '' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 8h13l-3-3M20 16H7l3 3" />
    </svg>
  )
}

function SearchIcon({ className = '' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4 4" />
    </svg>
  )
}

function CheckIcon({ className = '' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M5 12.5l4.5 4.5L19 7" />
    </svg>
  )
}

function ChevronDownIcon({ className = '' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M6 9.5l6 6 6-6" />
    </svg>
  )
}

function UploadIcon({ className = '' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 15.5V4" />
      <path d="M7.5 8.5L12 4l4.5 4.5" />
      <path d="M4 15.5v2.5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2.5" />
    </svg>
  )
}

function TrashIcon({ className = '' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 7h16" />
      <path d="M9.5 7V5.5A1.5 1.5 0 0 1 11 4h2a1.5 1.5 0 0 1 1.5 1.5V7" />
      <path d="M6.5 7l.8 11.2A2 2 0 0 0 9.3 20h5.4a2 2 0 0 0 2-1.8L17.5 7" />
      <path d="M10 11v5M14 11v5" />
    </svg>
  )
}

function GalleryIcon({ className = '' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <circle cx="8.5" cy="10" r="1.4" />
      <path d="M4.5 17.5l4.5-4 3 2.5 3.5-3.5 4 4.5" />
    </svg>
  )
}

// 活动时间图标：内联 SVG，24×24 线描，缩小时不丢线
function BackupIcon({ className = '' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 3.5v9" />
      <path d="M8.5 9.5L12 13l3.5-3.5" />
      <path d="M4.5 15v3.5A1.5 1.5 0 006 20h12a1.5 1.5 0 001.5-1.5V15" />
    </svg>
  )
}

function DayIcon({ className = '' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="#FF9800"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="5" />
      <line x1="12" y1="1" x2="12" y2="3" />
      <line x1="12" y1="21" x2="12" y2="23" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="1" y1="12" x2="3" y2="12" />
      <line x1="21" y1="12" x2="23" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </svg>
  )
}

function NightIcon({ className = '' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="#3F51B5"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  )
}

function PhoneFrame({ children }) {
  return (
    <div className="min-h-[100dvh] w-full overflow-x-hidden bg-transparent sm:flex sm:items-center sm:justify-center sm:p-6">
      <div className="relative mx-auto flex h-[100dvh] w-full max-w-[430px] flex-col overflow-hidden bg-transparent sm:h-[calc(100dvh-3rem)] sm:max-h-[900px] sm:rounded-[2rem] sm:bg-[#f7f9f8]/45 sm:shadow-[0_28px_70px_-24px_rgba(46,79,74,0.35)] sm:ring-1 sm:ring-[#2e4f4a]/10">
        {children}
      </div>
    </div>
  )
}

function ScreenHeader({ title, subtitle, onBack, progress, total, action }) {
  return (
    <header className="shrink-0 bg-[#f7f9f8]/55 px-4 py-3 shadow-[0_1px_0_rgba(46,79,74,0.05)] backdrop-blur-xl">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="返回"
          className="-ml-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink transition-colors active:bg-leaf-50"
        >
          <ArrowLeftIcon className="h-5 w-5" />
        </button>

        <div className="min-w-0 flex-1 pr-1">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="truncate text-[18px] font-semibold tracking-[0.06em] text-leaf-700">
              {title}
            </h2>
            <span className="shrink-0 text-[12px] text-ink-soft">{subtitle}</span>
          </div>
          <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-leaf-100/70">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#cfe8d7] to-[#2e4f4a] transition-[width] duration-300"
              style={{ width: `${(progress / total) * 100}%` }}
            />
          </div>
        </div>

        {action}
      </div>
    </header>
  )
}

function pickRandomHero(excludeId) {
  const candidates = ALL_BIRDS.filter(
    (bird) => bird.realImg && !bird.realImg.includes('placeholder'),
  )
  const pool = excludeId
    ? candidates.filter((bird) => bird.id !== excludeId)
    : candidates
  const shuffled = shuffle([...(pool.length ? pool : candidates)])
  return shuffled[0] ?? null
}

function HomePage({
  onStartLevel,
  onOpenDex,
  onOpenAbout,
  passedBeginner,
  passedAdvanced,
  unlocked,
}) {
  // 首页 Hero：每次挂载从图鉴中随机抽一只带实拍图的鸟
  const [heroBird, setHeroBird] = useState(() => pickRandomHero())
  const [heroOpen, setHeroOpen] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [heroVisible, setHeroVisible] = useState(true)
  // 序列：标题日历翻走 → 小鸟在标题原位接管 → 小鸟结束 → 标题翻回
  const [titleHidden, setTitleHidden] = useState(false)
  const [birdRun, setBirdRun] = useState(0)
  const firstRunRef = useRef(true)

  const handleTitleTap = () => setTitleHidden(true)
  const handleSequenceDone = useCallback(() => setTitleHidden(false), [])

  // 标题翻走后放鸟；标题在场时安排下一次自动播放（首屏快、之后 8~15 秒）
  useEffect(() => {
    if (titleHidden) {
      // 标题翻面约 560ms，走到约 43% 时小鸟就开始翻入，两者短暂交叉不空档
      const timer = window.setTimeout(
        () => setBirdRun((value) => value + 1),
        240,
      )
      return () => window.clearTimeout(timer)
    }
    const delay = firstRunRef.current
      ? 1000
      : 8000 + Math.random() * 7000
    firstRunRef.current = false
    const timer = window.setTimeout(() => setTitleHidden(true), delay)
    return () => window.clearTimeout(timer)
  }, [titleHidden])

  const refreshHero = () => {
    if (refreshing) return
    setRefreshing(true)
    setHeroVisible(false)
    window.setTimeout(() => {
      setHeroBird((current) => pickRandomHero(current?.id))
      setHeroVisible(true)
    }, 220)
    window.setTimeout(() => setRefreshing(false), 620)
  }

  const unlockedAdvanced = passedBeginner
  const unlockedMaster = passedAdvanced
  const currentProgressLevel = unlockedMaster
    ? 'master'
    : unlockedAdvanced
      ? 'advanced'
      : 'beginner'
  const collectedCount = unlocked?.size ?? 0
  const levelCards = [
    { id: 'beginner', label: '入门', en: 'BEGINNER', num: '01', unlocked: true },
    {
      id: 'advanced',
      label: '进阶',
      en: 'ADVANCED',
      num: '02',
      unlocked: unlockedAdvanced,
    },
    {
      id: 'master',
      label: '大师',
      en: 'MASTER',
      num: '03',
      unlocked: unlockedMaster,
    },
  ]
  const levelOrder =
    currentProgressLevel === 'advanced'
      ? ['advanced', 'beginner', 'master']
      : ['beginner', 'advanced', 'master']
  const orderedLevels = levelOrder.map((id) =>
    levelCards.find((card) => card.id === id),
  )

  const levelButtonClass = (levelId, unlocked) => {
    if (!unlocked) {
      return 'cursor-not-allowed bg-white/45 text-fg-subtle'
    }
    if (levelId === currentProgressLevel) {
      return 'level-primary'
    }
    return 'level-neutral'
  }

  return (
    <>
      <div className="relative flex h-full flex-col overflow-y-auto overflow-x-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div
            className="absolute -left-28 top-8 h-72 w-72 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(46,79,74,0.13) 0%, rgba(46,79,74,0) 70%)',
            }}
          />
          <div
            className="absolute -right-28 top-1/3 h-[340px] w-[340px] rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(91,126,116,0.18) 0%, rgba(91,126,116,0) 72%)',
            }}
          />
          <div
            className="absolute -bottom-24 left-1/4 h-80 w-80 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(165,190,181,0.24) 0%, rgba(165,190,181,0) 70%)',
            }}
          />
        </div>

        <header className="relative z-10 shrink-0 px-6 pt-8">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-end gap-3">
                <h1
                  role="button"
                  tabIndex={0}
                  aria-label="知啾，点击让小鸟登场"
                  onClick={handleTitleTap}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      handleTitleTap()
                    }
                  }}
                  className="logo-title logo-title-tap cursor-pointer whitespace-nowrap text-leaf-700"
                >
                  <span
                    className={`logo-flip-card ${
                      titleHidden ? 'is-flipped' : ''
                    }`}
                  >
                    知啾
                  </span>
                </h1>
                <p className="mb-1 text-[12px] font-semibold leading-[1.3] tracking-[0.04em] text-[#555555]">
                  杭州常见鸟类
                </p>
              </div>
              <p className="mt-2 text-[11px] leading-[1.4] text-[#888888]">
                三分钟认识身边的鸟
              </p>
            </div>

            <div className="shrink-0 select-none pt-1 text-right">
              <p className="text-[52px] font-black leading-[0.85] tracking-[-0.08em] text-[#c9d6cf]">
                {collectedCount}
              </p>
              <p className="mt-1 text-[9px] font-bold tracking-[0.18em] text-[#9dafa6]">
                / {TOTAL_BIRDS} 收集
              </p>
            </div>
          </div>

          {/* 小鸟在「知啾」原位接管舞台，结束后通知标题翻回 */}
          <PeekingBird run={birdRun} onDone={handleSequenceDone} />
        </header>

        {heroBird && (
          <main className="relative z-10 mt-6 flex w-full justify-end">
            <div className="hero-glow relative z-10 mr-1 aspect-square w-[min(78vw,330px,35dvh)]">
              <div className="absolute inset-0">
                <div
                  className={`hero-image-feather absolute inset-0 transition-opacity duration-300 ${
                    heroVisible ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <BirdImage
                    bird={heroBird}
                    prefer="real"
                    alt={heroBird.name}
                    className="h-full w-full"
                    fit="cover"
                    loading="eager"
                    fetchPriority="high"
                  />
                </div>
              </div>

              <div className="absolute -bottom-5 right-2 z-20 flex w-[min(84vw,320px)] items-center gap-2.5 rounded-full border border-white/70 bg-white/85 py-2.5 pl-4 pr-2.5 shadow-[0_14px_36px_-20px_rgba(46,79,74,0.28),0_2px_8px_rgba(31,35,40,0.04)] backdrop-blur-[10px]">
                <div className="min-w-0 flex-1">
                  <p className="break-words text-[17px] font-semibold leading-[1.2] tracking-[0.03em] text-leaf-800">
                    {heroBird.name}
                  </p>
                  <p className="truncate text-[9px] tracking-[0.03em] text-fg-muted">
                    {heroBird.englishName || '—'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setHeroOpen(true)}
                  aria-label={`查看${heroBird.name}图鉴详情`}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#4A7C59] px-2.5 py-1.5 text-[10px] font-medium text-white shadow-[0_4px_12px_rgba(74,124,89,0.25)] transition-colors hover:bg-[#3E6B48] active:bg-[#355c3f]"
                >
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-[#FFB300] shadow-[0_0_8px_rgba(255,179,0,0.9)]"
                  />
                  查看图鉴
                  <span aria-hidden="true" className="text-[11px] leading-none text-[#FFB300]">
                    ↗
                  </span>
                </button>

                <button
                  type="button"
                  onClick={refreshHero}
                  disabled={refreshing}
                  aria-label="换一只鸟"
                  title="换一只鸟"
                  className="absolute -top-9 right-2 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-white/80 bg-white text-leaf-700 shadow-[0_6px_18px_-8px_rgba(46,79,74,0.35),inset_0_1px_0_rgba(255,255,255,0.9)] transition-colors hover:bg-white/95 active:bg-[#f4f8f5] disabled:opacity-70"
                >
                  <RefreshIcon
                    className={`h-4 w-4 ${
                      refreshing ? 'animate-[spin_0.6s_ease-in-out]' : ''
                    }`}
                  />
                </button>
              </div>
            </div>
          </main>
        )}

        <footer className="relative z-10 mt-10 shrink-0 px-4 pb-8">
          <div className="rounded-[28px] bg-white/25 p-3 shadow-[0_24px_60px_-42px_rgba(46,79,74,0.45)] backdrop-blur-xl">
            <div className="grid grid-cols-2 gap-3">
              {orderedLevels.map((card, index) => {
                const isActive = currentProgressLevel === card.id
                const isStaggered =
                  currentProgressLevel === 'master'
                    ? index === 1
                    : index === 2

                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => onStartLevel(card.id)}
                    disabled={!card.unlocked}
                    className={`relative overflow-hidden text-left transition-transform active:scale-[0.99] ${
                      isActive
                        ? 'col-span-2 z-10 h-[102px] -rotate-2 scale-[1.02] rounded-[26px] px-5 py-4 shadow-[0_20px_40px_rgba(46,125,50,0.3),inset_0_1px_0_rgba(255,255,255,0.18)]'
                        : `h-[88px] rounded-[26px] px-4 py-3 ${
                            isStaggered ? 'mt-3' : ''
                          }`
                    } ${levelButtonClass(card.id, card.unlocked)}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute font-black leading-none tracking-[-0.08em] ${
                        isActive
                          ? '-right-2 -top-2 text-[60px] text-white/20'
                          : '-right-1 top-0 text-[46px] text-leaf-700/10'
                      }`}
                    >
                      {card.num}
                    </span>
                    <span
                      className={`relative flex items-center gap-1 font-bold ${
                        isActive ? 'text-[18px]' : 'text-[16px]'
                      }`}
                    >
                      {card.label}
                      {!card.unlocked && <span aria-hidden="true">🔒</span>}
                    </span>
                    <span
                      className={`relative mt-2 block text-[9px] font-bold tracking-[0.18em] ${
                        isActive ? 'text-white/55' : 'text-leaf-700/45'
                      }`}
                    >
                      {card.en}
                    </span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-4 right-5 text-[20px] leading-none text-[#FFB300]"
                      >
                        ↗
                      </span>
                    )}
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              onClick={onOpenDex}
              className="mt-3 flex h-11 w-full items-center justify-between rounded-[18px] bg-white/55 px-4 text-[13px] font-medium text-leaf-700 backdrop-blur-xl transition-colors hover:bg-white/75 active:bg-white/85"
            >
              <span>我的图鉴</span>
              <span className="flex items-center gap-2 text-[10px] text-leaf-700/55">
                {collectedCount} / {TOTAL_BIRDS}
                <span
                  aria-hidden="true"
                  className="text-[13px] text-leaf-700/45"
                >
                  ↗
                </span>
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenAbout}
            className="mx-auto mt-3 block text-[10px] text-fg-muted transition-colors hover:text-leaf-700"
          >
            关于知啾
          </button>
        </footer>
      </div>

      {heroBird && heroOpen && (
        <BirdModal
          bird={heroBird}
          onClose={() => setHeroOpen(false)}
          unlocked={unlocked}
        />
      )}
    </>
  )
}

// 首页标题区的探头小鸟彩蛋：只从有手绘图的鸟里抽，绝不回退实拍图
const PEEK_BIRDS = ALL_BIRDS.filter((bird) => bird.cartoonImg)
// 运行时验证过、确实能加载的手绘图鸟 id（首屏优先用它，避免第一只就 404）
const peekVerifiedIds = new Set()
// 运行时确认加载失败的手绘图鸟 id（之后不再抽到）
const peekFailedIds = new Set()
// 单次最多试探多少只鸟的手绘图，超过就暂时隐藏彩蛋，避免死循环
const PEEK_MAX_ATTEMPTS = 10

// 排查日志：确认可选池不是只剩 1 只
console.log(
  'cartoonPool length:',
  PEEK_BIRDS.length,
  PEEK_BIRDS.map((bird) => bird.name),
)

// 闲庭信步：雉科、秧鸡科、鸠鸽科、鸥科
const STROLL_BIRD_NAMES = new Set([
  '环颈雉',
  '灰胸竹鸡',
  '白鹇',
  '黑水鸡',
  '白骨顶',
  '骨顶鸡',
  '白胸苦恶鸟',
  '珠颈斑鸠',
  '山斑鸠',
])
// 鸥类与鸠鸽同款踱步（红嘴鸥、西伯利亚银鸥等），按科 + 名称兜底
const STROLL_FAMILIES = new Set(['鸠鸽科', '鸥科'])
// 鸻鹬类统一并入小跑（按科判定，避开鸭科 / 鸊鷉科 / 鸥科）
const TROT_FAMILIES = new Set(['鸻科', '鹬科', '反嘴鹬科'])

// 按鸟种类型映射彩蛋行为（顺序即优先级：先排除麻雀，再逐类判定）
function getBirdBehavior(bird) {
  const name = bird?.name ?? ''
  // 1. 麻雀固定原地跳动，不能被「雀」规则捕获
  if (name === '麻雀') return 'hop'
  // 2. 闲庭信步：雉科 / 秧鸡科 / 鸠鸽科，以及鸥科（鸥类与鸠鸽完全同款）
  //    必须排在鸻鹬 trot 之前，鸥属于鸻形目，不能被按目/科误判成小跑
  if (STROLL_BIRD_NAMES.has(name)) return 'stroll'
  if (STROLL_FAMILIES.has(bird?.taxonomy?.family)) return 'stroll'
  if (name.includes('鸥')) return 'stroll'
  // 3. 小跑 / 快步走：白鹡鸰、乌鸫，以及全部鸻鹬类
  if (name === '白鹡鸰' || name === '乌鸫') return 'trot'
  if (TROT_FAMILIES.has(bird?.taxonomy?.family)) return 'trot'
  // 5. 游过：鸊鷉类
  if (name.includes('鸊鷉')) return 'swim'
  // 6. 鸭科踱步（含鸳鸯、各类秋沙鸭 / 麻鸭）
  if (name.includes('鸭') || name === '鸳鸯') return 'waddle'
  // 4. 只探头：鹭 / 鳽，以及猛禽夜行
  if (name.includes('鹭') || name.includes('鳽')) return 'probe'
  if (bird?.category === 'raptor') return 'probe'
  if (/隼|鸢|鹰|鵟|鸮|鸺鹠|夜鹰/.test(name)) return 'probe'
  // 2. 侧边反复探头：雀 / 莺 / 鹟 / 绣眼
  if (
    name.includes('雀') ||
    name.includes('莺') ||
    name.includes('鹟') ||
    name.includes('绣眼')
  ) {
    return 'peek'
  }
  // 7. 其余鸟类
  return 'hop'
}

// 各行为的默认体型与动画时长；后续可按鸟种覆盖
const BEHAVIOR_PRESETS = {
  hop: { size: 46, duration: 2400 },
  peek: { size: 44, duration: 2200 },
  trot: { size: 40, duration: 2400 },
  stroll: { size: 46, duration: 4400 },
  probe: { size: 42, duration: 6800 },
  swim: { size: 44, duration: 3400 },
  waddle: { size: 48, duration: 3200 },
}

// 入场翻页时长（需与 index.css 的 bird-page-in 一致）：翻转这段时间里行为动画必须待机
const PEEK_ENTER_MS = 560

// 被点一下的四种离开节奏（时长需与 index.css 的 .bird-flee-* 保持一致）
const FLEE_PRESETS = {
  dash: 420, // 默认：朝更近的舞台边界快速窜走
  forward: 640, // 鸭 / 秧鸡 / 雉类：稍微加速继续向前
  swim: 540, // 鸊鷉：向前游走，保持轻快
  calm: 900, // 鹭 / 猛禽：从容缩回
}

// 活动边界：左=「知啾」原位的舞台左缘，右=「杭」字前（与 CSS 的 --peek-travel 一致）
const PEEK_TRAVEL_FALLBACK = 62

// 每只鸟可覆盖的体型 / 行为，后续按鸟种补条目即可，组件逻辑不用动
const PEEK_BIRD_PROFILES = {
  // 示例：麻雀: { size: 38, behavior: 'hop' },
}

// 首页观感偏小：整体放大到 1.18 倍。只放大容器宽高，镜像仍只写在内层 img 上
const PEEK_SIZE_SCALE = 1.18
// 舞台左缘到「杭州常见鸟类」的「杭」字前的可用轨道宽度（px）
const PEEK_TRACK_WIDTH = 110

const peekProfileOf = (bird) => {
  const override = PEEK_BIRD_PROFILES[bird?.name] ?? {}
  const behavior = override.behavior ?? getBirdBehavior(bird)
  const preset = BEHAVIOR_PRESETS[behavior]
  const size = Math.round((override.size ?? preset.size) * PEEK_SIZE_SCALE)
  return {
    behavior,
    ...preset,
    ...override,
    size,
    // 鸟变大后可用位移相应收窄，右边界依旧停在「杭」字前
    travel: Math.max(PEEK_TRACK_WIDTH - size, 32),
  }
}

// 首屏使用：只在已验证可加载的鸟里挑
function pickVerifiedPeekBird(excludeId = null) {
  const pool = PEEK_BIRDS.filter(
    (item) =>
      peekVerifiedIds.has(item.id) &&
      item.id !== excludeId &&
      !peekFailedIds.has(item.id),
  )
  if (pool.length === 0) return null
  return pool[Math.floor(Math.random() * pool.length)]
}

// 日常换鸟：从「所有有手绘图且未失败」的池子里随机，排除当前这只
function pickPoolBird(excludeId = null) {
  const usable = PEEK_BIRDS.filter((item) => !peekFailedIds.has(item.id))
  if (usable.length === 0) return null
  const others = usable.filter((item) => item.id !== excludeId)
  const pool = others.length > 0 ? others : usable
  const next = pool[Math.floor(Math.random() * pool.length)]
  console.log('[彩蛋] pool.length:', usable.length, '→ 下一只:', next?.name)
  return next
}

// run 变化表示一次序列开始；onDone 在小鸟退场完成后通知标题翻回
function PeekingBird({ run = 0, onDone }) {
  // 有缓存时直接命中，避免每次挂载都重新探测
  const [bird, setBird] = useState(() => pickVerifiedPeekBird())
  const [visible, setVisible] = useState(false)
  const [giveUp, setGiveUp] = useState(false)
  const [hopKey, setHopKey] = useState(0)
  // 每次出场递增，让动作层重新挂载、动画从头播放
  const [seq, setSeq] = useState(0)
  // 点击吓跑：{ dir: 'left'|'right', mode: 'dash'|'forward'|'swim'|'calm', x } ，null 表示不在逃跑
  const [fleeing, setFleeing] = useState(null)
  const stageRef = useRef(null)
  // 行为层：用来读「当前走到了哪」，判断离哪个舞台边界更近
  const actRef = useRef(null)
  const timersRef = useRef([])
  // 事件回调里读最新鸟，避免闭包拿到旧值
  const birdRef = useRef(bird)
  useEffect(() => {
    birdRef.current = bird
  }, [bird])

  // 清掉当前序列的全部定时器，点击逃跑时要立刻接管
  const clearTimers = () => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer))
    timersRef.current = []
  }

  // 预加载探测：随机顺序试手绘图，成功即缓存；失败静默跳过，最多试 10 只
  const probeForBird = ({ excludeId = null } = {}) =>
    new Promise((resolve) => {
      const order = [...PEEK_BIRDS]
        .filter(
          (item) =>
            item.id !== excludeId &&
            !peekVerifiedIds.has(item.id) &&
            !peekFailedIds.has(item.id),
        )
        .sort(() => Math.random() - 0.5)
        .slice(0, PEEK_MAX_ATTEMPTS)
      let position = 0
      const step = () => {
        if (position >= order.length) {
          resolve(null)
          return
        }
        const candidate = order[position]
        position += 1
        const image = new Image()
        image.onload = () => {
          peekVerifiedIds.add(candidate.id)
          resolve(candidate)
        }
        image.onerror = () => {
          step()
        }
        image.src = assetUrl(candidate.cartoonImg)
      }
      step()
    })

  // 没有任何可用手绘图时先探测；连续失败则暂时隐藏
  useEffect(() => {
    if (bird || giveUp) return undefined
    let cancelled = false
    probeForBird().then((found) => {
      if (cancelled) return
      if (found) setBird(found)
      else setGiveUp(true)
    })
    return () => {
      cancelled = true
    }
  }, [bird, giveUp])

  // 一次序列：抽鸟 → 出场 → 行为动画播完 → 淡出 → 通知标题翻回
  useEffect(() => {
    if (!run) return undefined
    const current = birdRef.current
    const next = pickPoolBird(current?.id ?? null) ?? current
    if (!next) {
      onDone?.()
      return undefined
    }
    const profile = peekProfileOf(next)
    setGiveUp(false)
    setFleeing(null)
    setSeq((value) => value + 1)
    setHopKey(0)
    setBird(next)
    setVisible(false)

    clearTimers()
    // 只留一帧左右的间隔让隐藏态先落地，紧接着就开始翻入，不再空等
    const enterDelay = 30
    timersRef.current.push(window.setTimeout(() => setVisible(true), enterDelay))
    // 翻入（PEEK_ENTER_MS）先单独走完，之后行为动画才开始，翻出也顺延同样的时间
    const hideAt = enterDelay + PEEK_ENTER_MS + profile.duration
    timersRef.current.push(window.setTimeout(() => setVisible(false), hideAt))
    // 小鸟翻出消失后，标题紧接着翻回来
    timersRef.current.push(window.setTimeout(() => onDone?.(), hideAt + 140))
    return clearTimers
  }, [run, onDone])

  // 活动边界横向宽度：「知啾」原位左缘 → 「杭」字前（读 CSS 变量，读不到用兜底值）
  const readStageTravel = () => {
    const stage = stageRef.current
    const raw = stage
      ? window.getComputedStyle(stage).getPropertyValue('--peek-travel')
      : ''
    const value = parseFloat(raw)
    return Number.isFinite(value) && value > 0 ? value : PEEK_TRAVEL_FALLBACK
  }

  // 行为层当前的水平位移，即小鸟离「知啾」原位走了多远
  const readTravelProgress = () => {
    const el = actRef.current
    if (!el) return 0
    const matrix = window.getComputedStyle(el).transform
    if (!matrix || matrix === 'none') return 0
    try {
      return new DOMMatrixReadOnly(matrix).m41 || 0
    } catch {
      return 0
    }
  }

  // 点击小鸟：按行为决定离开方式，方向与距离都以舞台的活动边界为准
  const handleFlee = (event) => {
    event.stopPropagation()
    if (!visible || fleeing || !bird) return
    const profile = peekProfileOf(bird)
    const travel = readStageTravel()
    const progress = Math.min(Math.max(readTravelProgress(), 0), travel)
    const leftDist = progress
    const rightDist = travel - progress

    let dir = leftDist <= rightDist ? 'left' : 'right'
    let mode = 'dash'
    if (profile.behavior === 'waddle' || profile.behavior === 'stroll') {
      // 鸭 / 秧鸡 / 雉类：不判断左右，稍微加速继续向前，从「杭」前离开
      dir = 'right'
      mode = 'forward'
    } else if (profile.behavior === 'swim') {
      // 鸊鷉：继续向前，保持轻快的速度感
      dir = 'right'
      mode = 'swim'
    } else if (profile.behavior === 'probe') {
      // 鹭 / 猛禽：不慌乱，从容缩回「知啾」那一侧
      dir = 'left'
      mode = 'calm'
    }

    // 指到边界再略微越界，保证完全离开舞台可见范围
    const overshoot = 26
    const x =
      dir === 'right' ? travel - progress + overshoot : -(progress + overshoot)

    clearTimers()
    setFleeing({ dir, mode, x })
    const duration = FLEE_PRESETS[mode]
    timersRef.current.push(
      window.setTimeout(() => {
        setVisible(false)
        timersRef.current.push(window.setTimeout(() => onDone?.(), 140))
      }, duration + 30),
    )
  }

  // 手绘图加载失败：记为失败并静默换一只
  const handleImageError = () => {
    const current = birdRef.current
    if (!current) return
    peekVerifiedIds.delete(current.id)
    peekFailedIds.add(current.id)
    const next = pickPoolBird(current.id)
    if (!next) return
    setSeq((value) => value + 1)
    setHopKey(0)
    setBird(next)
  }

  const profile = bird ? peekProfileOf(bird) : null
  // 逃跑方向决定手绘图的朝向：向左逃就要朝左，不能倒着走
  const facingLeft = fleeing?.dir === 'left'

  return (
    <>
      {bird && !giveUp && (
        <div className="pointer-events-none absolute left-6 top-9 z-20">
          <div
            ref={stageRef}
            onClick={handleFlee}
            className={`bird-peek-stage -m-1.5 block p-1.5 ${
              visible
                ? 'is-visible pointer-events-auto cursor-pointer opacity-100'
                : 'pointer-events-none opacity-0'
            } ${fleeing ? `is-fleeing bird-flee-${fleeing.mode}` : ''}`}
            style={{
              width: profile.size,
              height: profile.size,
              // 命中区域比图片大 6px，手机上更好点
              boxSizing: 'content-box',
              // 放大后按鸟宽收窄位移，右边界仍停在「杭」字前
              '--peek-travel': `${profile.travel}px`,
              ...(fleeing ? { '--flee-x': `${fleeing.x}px` } : {}),
            }}
          >
            <span
              key={`${seq}-${bird.id}`}
              ref={actRef}
              className={`bird-action bird-act-${profile.behavior} block h-full w-full`}
              // 翻入期间行为动画待机，等翻转落定才开始走动，避免位移把翻转盖掉
              style={{ animationDelay: `${PEEK_ENTER_MS}ms` }}
            >
              {/* 中层翻页层：只负责 3D 翻转与透明度，位置与镜像都不在这里 */}
              <span
                className="bird-action bird-page block h-full w-full"
                style={{
                  '--page-out-delay': `${PEEK_ENTER_MS + profile.duration - 450}ms`,
                }}
              >
                <span
                  key={hopKey}
                  className={`block h-full w-full ${hopKey > 0 ? 'bird-hop' : ''}`}
                >
                  <img
                    src={assetUrl(bird.cartoonImg)}
                    alt=""
                    draggable={false}
                    loading="lazy"
                    onError={handleImageError}
                    className="h-full w-full border-0 object-contain"
                    style={{
                      background: 'transparent',
                      border: 'none',
                      boxShadow: 'none',
                      // 镜像只作用在最内层图片上：默认朝右，向左逃时翻成朝左
                      transform: facingLeft ? 'scaleX(1)' : 'scaleX(-1)',
                    }}
                  />
                </span>
              </span>
            </span>
          </div>
        </div>
      )}
    </>
  )
}

function AboutPage({ onBack }) {
  return (
    <div className="flex h-full flex-col overflow-y-auto overflow-x-hidden">
      <header className="sticky top-0 z-10 shrink-0 border-b border-leaf-100 bg-[#f7f9f8]/85 backdrop-blur-sm px-4 py-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="返回"
            className="-ml-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink transition-colors active:bg-leaf-50"
          >
            <ArrowLeftIcon className="h-5 w-5" />
          </button>
          <h2 className="text-[18px] font-semibold tracking-[0.06em] text-leaf-700">
            关于知啾
          </h2>
        </div>
      </header>

      <div className="px-6 pb-10 pt-6">
        <p className="text-[15px] leading-[1.75] text-ink">
          知啾是一个认识杭州常见鸟的小练习。每局 {QUESTIONS_PER_LEVEL} 题，答对就能在图鉴里点亮那一种。
        </p>

        <section className="mt-7">
          <h3 className="text-[13px] font-medium tracking-[0.04em] text-ink-soft">
            怎么玩
          </h3>
          <div className="mt-3 flex flex-col gap-2.5 text-[14px] leading-[1.7] text-ink">
            <p>从入门开始。答对 {PASS_THRESHOLD} 题进入下一关。</p>
            <p>进阶和大师需要先通过前一关。</p>
            <p>没点亮的鸟会优先出现，点亮过的还会再遇到，用来复习。</p>
            <p>图鉴里点开已点亮的卡片，可以在手绘图和实拍图之间切换。</p>
          </div>
        </section>

        <section className="mt-7">
          <h3 className="text-[13px] font-medium tracking-[0.04em] text-ink-soft">
            图鉴里有什么
          </h3>
          <p className="mt-3 text-[14px] leading-[1.75] text-ink">
            共 {TOTAL_BIRDS} 种，分成城市林地、水边湿地、林地山野、猛禽夜行。每种鸟标了入门、进阶或大师，和答题关卡用的是同一套难度。
          </p>
        </section>

        <section className="mt-7">
          <h3 className="text-[13px] font-medium tracking-[0.04em] text-ink-soft">
            进度存在哪里
          </h3>
          <p className="mt-3 text-[14px] leading-[1.75] text-ink">
            点亮记录和通关记录只保存在这台设备的浏览器里，不会上传。换浏览器或清空网站数据后会消失。图鉴页右上角可以重置。
          </p>
        </section>

        <section className="mt-7">
          <h3 className="text-[13px] font-medium tracking-[0.04em] text-ink-soft">
            这个仓库
          </h3>
          <p className="mt-3 text-[14px] leading-[1.75] text-ink">
            页面部署在 GitHub Pages。鸟种数据、题目和图片都在这个仓库里。
          </p>
          <a
            href="https://github.com/Maltodextrin27/zhijiu"
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex rounded-full border border-leaf-200 bg-white px-4 py-2 text-[13px] font-medium text-leaf-700 transition-colors active:bg-leaf-50"
          >
            在 GitHub 上查看
          </a>
        </section>

        <section className="mt-7">
          <h3 className="text-[13px] font-medium tracking-[0.04em] text-ink-soft">
            资源与致谢
          </h3>
          <div className="mt-3 flex flex-col gap-2.5 text-[14px] leading-[1.75] text-ink">
            <p>
              图片来源：本项目的鸟类实拍图部分来自 eBird（Macaulay Library），部分由本人及朋友拍摄和分享，仅用于非商业性的课程练习与展示。如需引用或商用，请自行联系原始版权所有者。
            </p>
            <p>
              声音来源：本项目已收录的鸟鸣录音均下载自 Xeno-canto 网站，遵循 CC BY-NC-SA 4.0 协议。为适配练习与网页加载，原始录音已进行截取、压缩等剪辑处理，并以本地音频文件形式存放于本项目中，仅用于非商业课程练习；原始录音版权归各位录音师所有。部分录音受限的鸟种暂不提供音频，仅以文字描述声音特征。
            </p>
            <p>
              致谢：感谢 eBird 与 Xeno-canto 提供的开放资源，以及所有录音师和摄影师的无私分享。
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}

function QuizPage({ questions, level, onBack, onFinish, onCorrect, unlocked }) {
  const [qIndex, setQIndex] = useState(0)
  const [selected, setSelected] = useState(null)
  const [playing, setPlaying] = useState(false)
  const [audioFailed, setAudioFailed] = useState(false)
  const [audioErrorKey, setAudioErrorKey] = useState(0)
  const [unlockBird, setUnlockBird] = useState(null)
  const [peekBird, setPeekBird] = useState(null)
  const [hintLevel, setHintLevel] = useState(0)
  const scrollRef = useRef(null)
  const correctRef = useRef(0)
  const audioRef = useRef(null)

  const question = questions[qIndex]
  const answered = selected !== null

  // 停止并释放当前音频（切题 / 离开答题页时调用）
  function stopAudio() {
    const audio = audioRef.current
    if (!audio) return
    audio.pause()
    audioRef.current = null
    setPlaying(false)
  }

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
    setHintLevel(0)
    setUnlockBird(null)
    setPeekBird(null)
    setAudioFailed(false)
    stopAudio()
  }, [qIndex])

  // 卸载时确保音频停止，避免继续播放
  useEffect(() => () => stopAudio(), [])

  useEffect(() => {
    if (!audioErrorKey) return
    const timer = setTimeout(() => setAudioErrorKey(0), 2400)
    return () => clearTimeout(timer)
  }, [audioErrorKey])

  // 防御：题目缺失时渲染回退界面，避免读取 undefined.question 导致整页白屏
  if (!question) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-leaf-100 text-leaf-500">
          <BirdIcon className="h-8 w-8" />
        </span>
        <p className="text-[15px] leading-[1.6] text-ink-soft">
          该关卡题库准备中，敬请期待
        </p>
        <button
          type="button"
          onClick={onBack}
          className="rounded-2xl border border-leaf-200 bg-white px-6 py-3 text-[15px] font-medium text-leaf-700 transition-colors active:bg-leaf-50"
        >
          返回首页
        </button>
      </div>
    )
  }

  const isCorrect = selected === question.answerIndex
  const isLast = qIndex === questions.length - 1
  // 没有本地录音（受限鸟），或音频加载失败时，改用「声音特征」文字卡片
  const audioUnavailable = !question.bird?.audioUrl || audioFailed

  // 选项布局：图片题固定田字格；文字题按最长选项字数决定田字格或单列
  const isImageQuestion = Boolean(question.optionImages)
  const longestOptionLength = Math.max(
    ...question.options.map((option) => option.length),
  )
  const useSingleColumn = longestOptionLength > 8

  function handlePlaySound() {
    // 再点一次 = 停止
    if (playing) {
      stopAudio()
      return
    }

    const audioUrl = question.bird?.audioUrl
    // 没有本地录音的题不渲染按钮，这里兜底静默返回
    if (!audioUrl) return

    // 切题后旧音频可能还在，先停掉
    stopAudio()

    const audio = new Audio(audioUrl)
    audio.preload = 'auto'
    audioRef.current = audio
    let failed = false

    const finish = () => {
      audio.pause()
      if (audioRef.current === audio) audioRef.current = null
      setPlaying(false)
    }

    const fail = (message) => {
      if (failed) return
      failed = true
      console.error(`[知啾] 音频加载失败：${audioUrl}`, message)
      finish()
      // 文件缺失或解码失败时，回退成文字卡片
      setAudioFailed(true)
      setAudioErrorKey(Date.now())
    }

    audio.addEventListener('ended', finish)
    audio.addEventListener('error', () => {
      fail(audio.error?.message ?? '无法加载本地音频文件')
    })

    setPlaying(true)
    audio.play().catch((error) => fail(error?.message ?? '播放被浏览器阻止'))
  }

  function handleNext() {
    if (isLast) {
      onFinish(correctRef.current, questions.length)
      return
    }
    setPlaying(false)
    setSelected(null)
    setQIndex((index) => index + 1)
  }

  return (
    <div className="relative flex h-full flex-col">
      <ScreenHeader
        title={level.title}
        subtitle={`${qIndex + 1} / ${questions.length}`}
        onBack={onBack}
        progress={qIndex + 1}
        total={questions.length}
      />

      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto overflow-x-hidden px-5 pb-8 pt-9"
      >
        <span className="inline-flex items-center rounded-full bg-[#e8f5e9]/85 px-3.5 py-1.5 text-[12px] font-medium text-leaf-800 shadow-[0_2px_8px_rgba(46,79,74,0.04)] backdrop-blur-md">
          {QUESTION_TYPE_LABELS[question.type] ?? '识别练习'}
        </span>

        <h2 className="mt-4 text-[22px] font-semibold leading-[1.6] text-ink">
          {question.question}
        </h2>

        {question.hints?.length > 0 && !answered && (
          <div className="mt-3">
            {Array.isArray(question.hints) && hintLevel === 0 ? (
              <button
                type="button"
                onClick={() => setHintLevel(1)}
                className="inline-flex items-center gap-1 rounded-full bg-leaf-50 px-3 py-1.5 text-[12px] font-medium text-leaf-600 transition-colors hover:bg-leaf-100"
              >
                <span aria-hidden="true">💡</span>
                <span>需要提示？</span>
              </button>
            ) : (
              <div className="space-y-1.5">
                {question.hints.slice(0, hintLevel).map((h, i) => (
                  <p
                    key={i}
                    className="flex items-start gap-1.5 text-[13px] leading-[1.6] text-ink-soft"
                  >
                    <span aria-hidden="true" className="mt-[2px] shrink-0">💡</span>
                    <span className="text-leaf-700/85">{h}</span>
                  </p>
                ))}
                {hintLevel < question.hints.length && (
                  <button
                    type="button"
                    onClick={() => setHintLevel(hintLevel + 1)}
                    className="mt-1 inline-flex items-center gap-1 rounded-full bg-leaf-50 px-3 py-1 text-[12px] font-medium text-leaf-600 transition-colors hover:bg-leaf-100"
                  >
                    <span aria-hidden="true">💡</span>
                    <span>再深一点</span>
                  </button>
                )}
                {hintLevel >= question.hints.length && (
                  <p className="text-[11px] text-ink-soft/60">提示已全部揭晓</p>
                )}
              </div>
            )}
          </div>
        )}

        {(question.type === 'sound' || question.type === 'composite') &&
          (audioUnavailable ? (
            <div className="mt-4 flex items-start gap-3 rounded-2xl bg-[#f2f7f4] px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]">
              <span
                aria-hidden="true"
                className="mt-[2px] shrink-0 text-[15px] leading-none"
              >
                🎵
              </span>
              <p className="min-w-0 flex-1 text-[13px] leading-[1.7] text-leaf-800/85">
                <span className="font-medium text-leaf-700">声音特征：</span>
                {question.audio_text || question.question}
              </p>
            </div>
          ) : (
            <button
              type="button"
              onClick={handlePlaySound}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/85 px-4 py-2.5 text-[13px] font-medium text-leaf-700 shadow-[0_4px_16px_rgba(31,35,40,0.04)] backdrop-blur-md transition-colors active:bg-white"
            >
              <span aria-hidden="true" className="text-[15px] leading-none">
                {playing ? '⏸' : '🔊'}
              </span>
              {playing ? '播放中...（点击停止）' : '播放鸟鸣声'}
            </button>
          ))}

        <div
          className={
            isImageQuestion || !useSingleColumn
              ? 'mt-6 grid grid-cols-2 gap-3'
              : 'mt-6 flex flex-col gap-3'
          }
        >
          {(question.optionImages || question.options).map((opt, index) => {
            const isImage = isImageQuestion
            const isPicked = selected === index
            const isAnswer = index === question.answerIndex
            // 图片题强制使用实拍图；找不到同名鸟时退回题目自带图片路径
            const optionBird = isImage
              ? (BIRDS_BY_NAME.get(question.options[index]) ?? {
                  name: question.options[index],
                  realImg: opt,
                })
              : null

            let stateClass =
              'bg-white text-ink shadow-[0_4px_20px_rgba(31,35,40,0.04)]'
            let imageStateClass =
              'bg-white shadow-[0_4px_20px_rgba(31,35,40,0.04)]'
            if (answered && isAnswer) {
              stateClass =
                'bg-[#e8f5e9] text-leaf-800 shadow-[0_0_0_1px_rgba(165,214,167,0.55),0_6px_20px_rgba(46,125,50,0.10)]'
              imageStateClass =
                'bg-white shadow-[0_0_0_3px_rgba(165,214,167,0.9),0_8px_24px_rgba(46,125,50,0.14)]'
            } else if (answered && isPicked && !isAnswer) {
              stateClass =
                'bg-[#fff1ee] text-[#b33a2b] shadow-[0_0_0_1px_rgba(209,36,47,0.12),0_4px_16px_rgba(209,36,47,0.05)]'
              imageStateClass =
                'bg-white shadow-[0_0_0_3px_rgba(244,170,170,0.8),0_8px_24px_rgba(209,36,47,0.08)]'
            } else if (answered) {
              stateClass =
                'bg-white/65 text-ink-soft shadow-[0_2px_10px_rgba(31,35,40,0.03)]'
              imageStateClass =
                'bg-white opacity-60 shadow-[0_4px_20px_rgba(31,35,40,0.04)]'
            }
            const optionBadgeClass =
              answered && isAnswer
                ? 'bg-[#d7efdc] text-leaf-800'
                : answered && isPicked
                  ? 'bg-[#ffe3dc] text-[#b33a2b]'
                  : 'bg-[#f1f5f3] text-ink-soft'

            return (
              <button
                key={`${question.id}-${index}`}
                type="button"
                onClick={() => {
                  if (answered) {
                    // 已作答：图片题点击图片查看鸟类资料，不参与对错判断
                    if (isImage && optionBird) setPeekBird(optionBird)
                    return
                  }
                  setSelected(index)
                  if (index === question.answerIndex) {
                    correctRef.current += 1
                    // 首次解锁：先弹窗，等用户确认后再点亮
                    const alreadyUnlocked = unlocked.has(question.birdId)
                    if (!alreadyUnlocked) {
                      setUnlockBird(question.bird)
                    } else {
                      onCorrect(question.birdId)
                    }
                  }
                }}
                aria-disabled={answered}
                aria-label={
                  answered && isImage
                    ? `查看 ${question.options[index]} 的资料`
                    : question.options[index]
                }
                className={`relative overflow-hidden rounded-2xl text-left transition-all ${
                  isImage
                    ? `aspect-square ${answered ? 'cursor-pointer' : ''}`
                    : useSingleColumn
                      ? 'flex items-start gap-3 px-4 py-3.5 text-[16px]'
                      : 'flex items-center gap-3 px-4 py-3.5 text-[16px]'
                } ${isImage ? imageStateClass : stateClass}`}
              >
                {isImage ? (
                  <>
                    <BirdImage
                      bird={optionBird}
                      prefer="real"
                      alt={question.options[index]}
                      className="h-full w-full object-cover"
                      fetchPriority="low"
                    />
                    <span className="pointer-events-none absolute left-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#1f2328]/55 text-[11px] font-medium text-white shadow-[0_2px_8px_rgba(0,0,0,0.15)] backdrop-blur-md">
                      {String.fromCharCode(65 + index)}
                    </span>
                  </>
                ) : (
                  <>
                    <span
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold ${optionBadgeClass}`}
                    >
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span
                      className={`min-w-0 flex-1 whitespace-normal break-words leading-[1.6] ${
                        useSingleColumn ? 'text-left' : ''
                      }`}
                    >
                      {opt}
                    </span>
                  </>
                )}
              </button>
            )
          })}
        </div>

        {isImageQuestion && answered && (
          <p className="animate-fade-in-up mt-4 text-[13px] leading-[1.6] text-[#888]">
            💡 答题后，点击选项图片可查看该鸟的详细资料
          </p>
        )}

        <div className="mt-6">
          {!answered ? (
            <div className="rounded-[20px] bg-white/60 px-5 py-6 text-center text-[14px] leading-[1.7] text-ink-soft shadow-[0_4px_20px_rgba(31,35,40,0.03)] backdrop-blur-md">
              选择一个答案，这里会显示对错与解析
            </div>
          ) : (
            <div className="rounded-[20px] bg-white/85 px-5 py-5 shadow-[0_8px_28px_-20px_rgba(31,35,40,0.14)] backdrop-blur-md">
              <p className="flex items-center gap-2 text-[15px] font-semibold text-leaf-700">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-leaf-700 text-[12px] text-white">
                  {isCorrect ? '✓' : '!'}
                </span>
                {isCorrect ? '答对啦' : '再想想'}
              </p>
              <p className="mt-2 text-[14px] leading-[1.8] text-ink-soft">
                {question.explanation}
              </p>
              {isImageQuestion && question.bird && (
                <div className="mt-3 flex gap-3 rounded-2xl bg-[#f7faf8] p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-leaf-100">
                    <BirdImage
                      bird={{
                        name: question.bird.name,
                        realImg: question.bird.realImg,
                      }}
                      prefer="real"
                      alt={`${question.bird.name} 实拍图`}
                      className="h-full w-full object-cover"
                      loading="eager"
                      fetchPriority="high"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold text-ink">
                      {question.bird.name}
                    </p>
                    <p className="mt-1 text-[12px] leading-[1.75] text-ink-soft">
                      {question.bird.features ?? '暂无特征描述'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {answered && !unlockBird && (
        <div className="shrink-0 px-4 pb-6 pt-3">
          <button
            type="button"
            onClick={handleNext}
            className="w-full rounded-full bg-leaf-700 px-6 py-4 text-[16px] font-semibold text-white shadow-[0_12px_30px_-12px_rgba(46,79,74,0.5)] transition-colors hover:bg-leaf-600 active:bg-leaf-800"
          >
            {isLast ? '完成挑战' : '下一题'}
          </button>
        </div>
      )}

      {unlockBird && (
        <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/45 p-5">
          <div className="unlock-stamp unlock-sheen relative w-full max-w-[360px] overflow-hidden rounded-3xl bg-white shadow-[0_20px_60px_-20px_rgba(31,61,42,0.6)]">
            <div className="bg-gradient-to-b from-leaf-50 to-white px-5 pb-5 pt-6 text-center">
              <span className="text-[28px] leading-none">🎉</span>
              <p className="mt-2 text-[15px] font-semibold text-leaf-700">
                解锁新鸟类！
              </p>
            </div>

            <div className="px-5">
              <div className="mx-auto aspect-square w-full max-w-[260px] overflow-hidden rounded-2xl bg-leaf-50 shadow-[0_10px_24px_-14px_rgba(31,61,42,0.55)]">
                <BirdImage
                  bird={unlockBird}
                  prefer="real"
                  alt={unlockBird.name}
                  className="h-full w-full object-cover"
                  loading="eager"
                  fetchPriority="high"
                />
              </div>

              <p className="mt-4 text-center text-[22px] font-bold tracking-[0.04em] text-ink">
                {unlockBird.name}
              </p>

              <p className="mt-2 text-[13px] leading-[1.7] text-ink-soft">
                {unlockBird.features ?? '暂无特征描述'}
              </p>
            </div>

            <div className="px-5 pb-5 pt-4">
              <button
                type="button"
                onClick={() => {
                  onCorrect(unlockBird.id)
                  setUnlockBird(null)
                }}
                className="w-full rounded-xl bg-leaf-700 px-6 py-3.5 text-[16px] font-medium text-white shadow-none transition-colors hover:bg-leaf-600 active:bg-leaf-600"
              >
                太棒了！
              </button>
            </div>
          </div>
        </div>
      )}

      {peekBird && (
        <BirdPeekCard bird={peekBird} onClose={() => setPeekBird(null)} />
      )}

      {audioErrorKey > 0 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-24 z-40 flex justify-center px-4">
          <div className="animate-fade-in max-w-[340px] rounded-2xl bg-black/75 px-4 py-3 text-[13px] leading-[1.6] text-white">
            该音频暂不可用
          </div>
        </div>
      )}

    </div>
  )
}

const DEX_TABS = [
  { id: 'all', label: '全部' },
  { id: 'city', label: '城市林地' },
  { id: 'water', label: '水边湿地' },
  { id: 'forest', label: '林地山野' },
  { id: 'raptor', label: '猛禽夜行' },
  { id: 'lit', label: '已点亮' },
]

function DexPage({ onBack, unlocked, onReset }) {
  const unlockedCount = unlocked.size
  const [activeBird, setActiveBird] = useState(null)
  const [toastKey, setToastKey] = useState(0)
  const [tab, setTab] = useState('all')
  const [galleryOpen, setGalleryOpen] = useState(false)
  const [backupOpen, setBackupOpen] = useState(false)

  const visibleBirds = ALL_BIRDS.filter((bird) => {
    if (tab === 'all') return true
    if (tab === 'lit') return unlocked.has(bird.id)
    return bird.category === tab
  })

  useEffect(() => {
    if (!toastKey) return
    const timer = setTimeout(() => setToastKey(0), 1800)
    return () => clearTimeout(timer)
  }, [toastKey])

  return (
    <div
      className="relative flex h-full flex-col"
      style={{
        backgroundImage:
          'radial-gradient(circle at 8% 10%, rgba(46,79,74,0.08) 0%, rgba(46,79,74,0) 42%), radial-gradient(circle at 92% 18%, rgba(91,126,116,0.10) 0%, rgba(91,126,116,0) 46%), radial-gradient(circle at 30% 92%, rgba(165,190,181,0.12) 0%, rgba(165,190,181,0) 45%)',
      }}
    >
      <ScreenHeader
        title="我的图鉴"
        subtitle={`已点亮 ${unlockedCount} / ${TOTAL_BIRDS}`}
        onBack={onBack}
        progress={unlockedCount}
        total={TOTAL_BIRDS}
        action={
          <button
            type="button"
            onClick={onReset}
            className="shrink-0 self-start rounded-full bg-white/55 px-3 py-1.5 text-[11px] text-ink-soft backdrop-blur-md transition-colors hover:bg-white/75 active:bg-white/85"
          >
            重置进度
          </button>
        }
      />

      <div className="hide-scrollbar shrink-0 overflow-x-auto px-4">
        <div className="mx-auto flex w-max gap-2 pb-2 pt-3">
          {DEX_TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              aria-pressed={tab === item.id}
              className={`shrink-0 rounded-full px-3.5 py-2 text-[12px] font-medium transition-colors ${
                tab === item.id
                  ? 'bg-[#e8f5e9] text-leaf-800 shadow-[0_4px_14px_-12px_rgba(46,79,74,0.3)]'
                  : 'bg-white/55 text-ink-soft backdrop-blur-md hover:bg-white/70 active:bg-white/80'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto overflow-x-hidden px-5 pb-36 pt-3">
        <p className="text-[12px] leading-[1.6] text-ink-soft">
          答对题目即可点亮卡片，点击已点亮的鸟可以查看详情。
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3">
          {visibleBirds.map((bird) => {
            const lit = unlocked.has(bird.id)

            return (
              <button
                key={bird.id}
                type="button"
                onClick={() => {
                  if (lit) {
                    setActiveBird(bird)
                  } else {
                    setToastKey(Date.now())
                  }
                }}
                className={`overflow-hidden rounded-[20px] p-3 text-left shadow-[0_4px_20px_rgba(0,0,0,0.03)] transition-transform active:scale-[0.99] ${
                  lit ? 'bg-white/80' : 'bg-white/50'
                }`}
              >
                <div
                  className={`relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl ${
                    lit ? 'bg-transparent text-leaf-500' : 'bg-leaf-50/60 text-leaf-300'
                  }`}
                >
                  <BirdIcon className="absolute h-8 w-8" />
                  {lit && (
                    <BirdImage
                      bird={bird}
                      prefer="cartoon"
                      alt={bird.name}
                      className="relative h-full w-full object-cover"
                    />
                  )}
                </div>
                <p
                  className={`mt-3 text-[16px] font-semibold leading-[1.3] ${
                    lit ? 'text-ink' : 'text-ink-soft'
                  }`}
                >
                  {lit ? bird.name : '？？？'}
                </p>
                <p
                  className={`mt-1 text-[10px] leading-[1.6] ${
                    lit ? 'text-fg-subtle' : 'text-ink-soft/60'
                  }`}
                >
                  {lit ? '点击查看详情' : '未点亮'}
                </p>
              </button>
            )
          })}
        </div>

        {visibleBirds.length === 0 && (
          <p className="mt-10 text-center text-[14px] text-ink-soft">
            {tab === 'lit' ? '还没有点亮的鸟，先去挑战吧！' : '该分类暂无鸟类'}
          </p>
        )}
      </div>

      {toastKey > 0 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-6 z-40 flex justify-center px-6">
          <div className="animate-fade-in rounded-full bg-black/70 px-4 py-2 text-[13px] text-white">
            请先答对题目解锁
          </div>
        </div>
      )}

      {/* 右下角悬浮入口：备份/恢复在上，我的图库在下，垂直间距 12px */}
      <div className="absolute bottom-6 right-5 z-40 flex flex-col items-end gap-3">
        <button
          type="button"
          onClick={() => setBackupOpen(true)}
          aria-label="打开备份与恢复"
          className="flex items-center gap-2 rounded-full bg-white/85 px-4 py-2.5 text-[12px] font-medium text-[#2e4f4a] shadow-[0_8px_22px_-10px_rgba(46,79,74,0.4)] ring-1 ring-white/70 backdrop-blur-md transition-transform active:scale-[0.97]"
        >
          <BackupIcon className="h-4 w-4" />
          备份/恢复
        </button>
        <button
          type="button"
          onClick={() => setGalleryOpen(true)}
          aria-label="打开我的图库"
          className="flex items-center gap-2 rounded-full bg-[#2e4f4a] px-4 py-3 text-[13px] font-medium text-white shadow-[0_10px_28px_-8px_rgba(46,79,74,0.55)] transition-transform active:scale-[0.97]"
        >
          <GalleryIcon className="h-4 w-4" />
          我的图库
        </button>
      </div>

      {backupOpen && <BackupSheet onClose={() => setBackupOpen(false)} />}

      {galleryOpen && (
        <BirdGalleryModal
          onClose={() => setGalleryOpen(false)}
          unlocked={unlocked}
        />
      )}

      {activeBird && (
        <BirdModal
          bird={activeBird}
          onClose={() => setActiveBird(null)}
          unlocked={unlocked}
        />
      )}
    </div>
  )
}

const RESIDENCY_STYLES = {
  留鸟: 'bg-success-subtle text-success',
  冬候鸟: 'bg-accent-subtle text-accent',
  夏候鸟: 'bg-attention-subtle text-attention',
  旅鸟: 'bg-done-subtle text-done',
  迷鸟: 'bg-danger-subtle text-danger',
  '夏候鸟/旅鸟': 'bg-attention-subtle text-attention',
}

// 答题页「点击选项图片看资料」的轻量卡片：复用图鉴详情页的毛玻璃悬浮样式
function BirdPeekCard({ bird, onClose }) {
  return (
    <div className="absolute inset-0 z-[60] flex items-center justify-center p-5">
      <button
        type="button"
        aria-label="关闭鸟类资料"
        onClick={onClose}
        className="absolute inset-0 bg-[#1f2328]/45 backdrop-blur-[2px]"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${bird.name}资料`}
        className="animate-fade-in relative w-full max-w-[320px] overflow-hidden rounded-[24px] bg-white/90 shadow-[0_14px_44px_-14px_rgba(31,35,40,0.22)] backdrop-blur-xl"
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-leaf-50">
          <BirdImage
            bird={bird}
            prefer="real"
            alt={`${bird.name} 实拍图`}
            className="h-full w-full object-cover"
            loading="eager"
            fetchPriority="high"
          />
        </div>

        <div className="px-5 pb-5 pt-4">
          <h3 className="text-[19px] font-semibold leading-[1.3] text-leaf-800">
            {bird.name}
          </h3>
          {(bird.englishName || bird.scientificName) && (
            <div className="mt-0.5 space-y-0.5 text-[12px] leading-[1.5] text-ink-soft">
              {bird.englishName && <p>{bird.englishName}</p>}
              {bird.scientificName && (
                <p>
                  <i>{bird.scientificName}</i>
                </p>
              )}
            </div>
          )}
          <div className="mt-3 h-px bg-leaf-700/10" />
          <p className="mt-3 text-[12px] font-medium text-ink-soft">识别特征</p>
          <p className="mt-1.5 text-[13px] leading-[1.7] text-ink-soft">
            {bird.features ?? '暂无特征描述'}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="关闭"
          className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-lg bg-white/80 text-ink-soft shadow-[0_4px_14px_rgba(31,35,40,0.08)] backdrop-blur-md transition-colors hover:text-ink active:bg-white"
        >
          <CloseIcon className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}

function BirdModal({ bird, onClose, unlocked }) {
  // 图片模式：real 实拍 / cartoon 手绘
  const [mode, setMode] = useState('real')
  // 顶部形态标签：只负责切换官方形态，不参与轮播
  const [activeFormIndex, setActiveFormIndex] = useState(0)
  // 轮播位置：0 = 当前官方形态图，1..n = 我的上传
  const [slideIndex, setSlideIndex] = useState(0)
  const [isClosing, setIsClosing] = useState(false)
  // 本地上传图（IndexedDB），依次追加在官方图之后
  const [userImages, setUserImages] = useState([])
  const [uploading, setUploading] = useState(false)
  const [notice, setNotice] = useState('')
  // 基础手绘图是否真实可用：null = 检测中，false = 缺失（不显示切换按钮）
  const [cartoonAvailable, setCartoonAvailable] = useState(null)
  // 详情弹窗内的鸟鸣试听：只在有本地音频时出现喇叭按钮
  const [audioPlaying, setAudioPlaying] = useState(false)
  const audioRef = useRef(null)
  const fileInputRef = useRef(null)
  const noticeTimerRef = useRef(null)

  function stopAudio() {
    const audio = audioRef.current
    if (!audio) return
    audio.pause()
    audioRef.current = null
    setAudioPlaying(false)
  }

  // 换鸟或关闭弹窗时停止试听，避免声音残留
  useEffect(() => () => stopAudio(), [])

  function handlePlaySound() {
    if (audioPlaying) {
      stopAudio()
      return
    }
    if (!bird.audioUrl) return

    stopAudio()
    const audio = new Audio(bird.audioUrl)
    audio.preload = 'auto'
    audioRef.current = audio

    const finish = () => {
      audio.pause()
      if (audioRef.current === audio) audioRef.current = null
      setAudioPlaying(false)
    }

    audio.addEventListener('ended', finish)
    audio.addEventListener('error', () => {
      console.error(`[知啾] 音频加载失败：${bird.audioUrl}`)
      finish()
    })

    setAudioPlaying(true)
    audio.play().catch((error) => {
      console.error(`[知啾] 音频播放失败：${bird.audioUrl}`, error?.message)
      finish()
    })
  }

  // 换鸟时重置形态与轮播，并读取该鸟在 IndexedDB 中的本地图片
  useEffect(() => {
    let cancelled = false
    setActiveFormIndex(0)
    setSlideIndex(0)
    setUserImages([])
    getBirdUserImages(bird.name).then((list) => {
      if (!cancelled) setUserImages(list)
    })
    return () => {
      cancelled = true
    }
  }, [bird.name])

  // 卸载时清掉提示定时器
  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current)
    }
  }, [])

  // 探测基础手绘图：只有真实存在时才提供「切换手绘图」
  useEffect(() => {
    if (!bird.cartoonImg) {
      setCartoonAvailable(false)
      return undefined
    }
    let cancelled = false
    setCartoonAvailable(null)
    const probe = new Image()
    probe.onload = () => {
      if (!cancelled) setCartoonAvailable(true)
    }
    probe.onerror = () => {
      if (!cancelled) setCartoonAvailable(false)
    }
    probe.src = assetUrl(bird.cartoonImg)
    return () => {
      cancelled = true
    }
  }, [bird.cartoonImg])

  // 无多形态配置的鸟视为一张默认官方图
  const officialForms =
    bird.forms?.length > 0 ? bird.forms : [{ label: '', imageUrl: undefined }]
  const currentForm = officialForms[activeFormIndex] ?? officialForms[0]
  const formLabel = currentForm?.label ?? ''
  const formImageUrl = currentForm?.imageUrl
  const userImageCount = userImages.length
  const totalSlides = 1 + userImageCount
  const safeIndex = Math.min(slideIndex, totalSlides - 1)
  const isUserSlide = safeIndex > 0
  const currentUserImage = isUserSlide ? userImages[safeIndex - 1] : null
  const showPager = userImageCount > 0
  // 手绘图不可用时强制实拍，避免出现假的「切换」入口
  const canSwitchImage = cartoonAvailable === true
  const effectiveMode = canSwitchImage ? mode : 'real'
  const label = effectiveMode === 'cartoon' ? '手绘图' : '实拍图'
  const isUnlocked = unlocked?.has?.(bird.id)

  const showNotice = (text) => {
    setNotice(text)
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current)
    noticeTimerRef.current = setTimeout(() => setNotice(''), 2600)
  }

  const handleClose = () => {
    if (isClosing) return
    setIsClosing(true)
    setTimeout(onClose, 200)
  }

  // 切换形态只改变文字与形态图，图片本身由 BirdImage 负责逐级回退
  const handleFormChange = (index) => {
    setActiveFormIndex(index)
    setSlideIndex(0)
  }

  const handleSwitchClick = () => {
    if (!canSwitchImage) return
    setMode((prev) => (prev === 'cartoon' ? 'real' : 'cartoon'))
  }

  const goToSlide = (next) => {
    setSlideIndex(((next % totalSlides) + totalSlides) % totalSlides)
  }
  const showPrevSlide = () => goToSlide(safeIndex - 1)
  const showNextSlide = () => goToSlide(safeIndex + 1)

  // 选择文件后：压缩 → 写入图库 → 回读数据库并翻到新图
  const handleFiles = async (fileList) => {
    const files = Array.from(fileList ?? [])
    if (files.length === 0) return
    setUploading(true)
    try {
      const records = []
      let failed = 0
      for (let index = 0; index < files.length; index += 1) {
        const file = files[index]
        try {
          const dataUrl = await compressImageToDataUrl(file)
          records.push({
            id: `${Date.now()}-${index}-${Math.random().toString(36).slice(2, 7)}`,
            birdName: bird.name,
            formLabel,
            imageType: 'real',
            dataUrl,
            addedAt: Date.now(),
          })
        } catch (error) {
          failed += 1
          console.error('[详情] 图片处理失败', file?.name, error)
        }
      }
      if (records.length === 0) {
        showNotice('图片读取失败，请换一张试试')
        return
      }
      const saved = await addUserImages(records)
      const list = await getBirdUserImages(bird.name)
      setUserImages(list)
      const startIndex =
        list.findIndex((image) => records.some((record) => record.id === image.id)) + 1
      if (startIndex > 0) setSlideIndex(startIndex)
      if (isMemoryMode()) {
        showNotice('本地存储不可用（隐私模式？），图片仅保留在当前页面')
      } else if (saved < records.length) {
        showNotice(`有 ${records.length - saved} 张未保存成功，请查看控制台`)
      } else if (failed > 0) {
        showNotice(`已保存 ${saved} 张，${failed} 张无法读取`)
      }
    } catch (error) {
      console.error('[详情] 上传流程失败', error)
      showNotice(`上传失败：${error?.message ?? '未知错误'}`)
    } finally {
      setUploading(false)
    }
  }

  const handleFileChange = (event) => {
    handleFiles(event.target.files)
    event.target.value = ''
  }

  const handleDeleteCurrent = async () => {
    if (!currentUserImage) return
    if (!window.confirm('确定删除这张本地图片吗？')) return
    await deleteUserImage(currentUserImage.id)
    const next = userImages.filter((image) => image.id !== currentUserImage.id)
    setUserImages(next)
    setSlideIndex(Math.min(safeIndex, next.length))
  }

  return (
    <div
      className={`absolute inset-0 z-50 flex items-center justify-center p-5 transition-opacity duration-200 ${
        isClosing ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <button
        type="button"
        aria-label="关闭弹窗"
        onClick={handleClose}
        className="absolute inset-0 bg-[#1f2328]/45 backdrop-blur-[2px]"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${bird.name} 详情`}
        className={`relative z-10 max-h-full w-full max-w-[340px] overflow-y-auto rounded-[26px] bg-[#f7f9f7]/95 shadow-[0_24px_60px_-24px_rgba(31,35,40,0.45)] ring-1 ring-white/60 backdrop-blur-xl transition-all duration-200 ${
          isClosing ? 'translate-y-2 opacity-0' : 'translate-y-0 opacity-100'
        }`}
      >
        {bird.forms?.length > 1 && (
          <div
            className="flex flex-wrap justify-center gap-2 bg-white/60 px-4 py-3 pr-12 backdrop-blur-xl"
            aria-label="形态切换"
          >
            {bird.forms.map((form, index) => (
              <button
                key={`${form.label}-${form.imageUrl}`}
                type="button"
                aria-pressed={activeFormIndex === index}
                onClick={() => handleFormChange(index)}
                className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
                  activeFormIndex === index
                    ? 'bg-[#e8f5e9] text-leaf-800'
                    : 'bg-white/55 text-ink-soft hover:bg-white/75 active:bg-white/85'
                }`}
              >
                {form.label}
              </button>
            ))}
          </div>
        )}

        <div
          className={`relative aspect-square w-full overflow-hidden bg-transparent ${
            audioPlaying ? 'bird-audio-pulse' : ''
          }`}
        >
          {isUserSlide ? (
            <img
              key={currentUserImage?.id}
              src={currentUserImage?.dataUrl}
              alt={`${bird.name} — 我的上传 ${safeIndex}`}
              className="h-full w-full animate-fade-in bg-white/60 object-contain"
            />
          ) : (
            <BirdImage
              key={`${bird.id}-${effectiveMode}-${activeFormIndex}`}
              bird={bird}
              prefer={effectiveMode}
              formImageUrl={formImageUrl}
              alt={`${bird.name}${formLabel ? ` — ${formLabel}` : ''} — ${label}`}
              className={`h-full w-full ${
                effectiveMode === 'cartoon'
                  ? 'bird-sketch-alive'
                  : 'animate-fade-in'
              } bg-white/60 object-cover`}
              fetchPriority="high"
              loading="eager"
            />
          )}

          {/* 有用户上传图时才显示左右翻页箭头；箭头只翻图，不改变形态 */}
          {showPager && (
            <>
              <button
                type="button"
                onClick={showPrevSlide}
                aria-label="上一张"
                className="absolute left-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/75 text-leaf-700 shadow-[0_4px_14px_rgba(31,35,40,0.14)] backdrop-blur-md transition-colors hover:bg-white active:bg-white"
              >
                <ArrowLeftIcon className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={showNextSlide}
                aria-label="下一张"
                className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/75 text-leaf-700 shadow-[0_4px_14px_rgba(31,35,40,0.14)] backdrop-blur-md transition-colors hover:bg-white active:bg-white"
              >
                <ArrowLeftIcon className="h-4 w-4 rotate-180" />
              </button>
            </>
          )}

          {/* 翻到用户上传图时，在图片左上角给出轻量页码指示 */}
          {isUserSlide && (
            <div className="pointer-events-none absolute left-3 top-3 z-10 rounded-full bg-black/45 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md">
              我的上传 {safeIndex}/{userImageCount}
            </div>
          )}

          {/* 提示条放在底部操作栏上方，避免遮挡右上角关闭按钮与左右翻页箭头 */}
          {notice && (
            <div className="pointer-events-none absolute inset-x-3 bottom-16 z-20 flex justify-center">
              <div className="animate-fade-in max-w-full rounded-2xl bg-black/70 px-3 py-1.5 text-center text-[11px] leading-[1.5] text-white">
                {notice}
              </div>
            </div>
          )}

          {/* 底部操作栏：左侧上传本地图片，右侧切换实拍/手绘或删除当前上传图 */}
          <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              aria-busy={uploading}
              className="flex items-center gap-1.5 rounded-full bg-white/80 px-3.5 py-2 text-[12px] font-medium text-leaf-700 shadow-[0_4px_14px_rgba(31,35,40,0.08)] backdrop-blur-md transition-colors hover:bg-white active:bg-white disabled:opacity-60"
            >
              <UploadIcon className="h-3.5 w-3.5" />
              {uploading ? '上传中…' : '+ 上传我的图片'}
            </button>
            {isUserSlide ? (
              <button
                type="button"
                onClick={handleDeleteCurrent}
                className="flex items-center gap-1.5 rounded-full bg-white/80 px-3.5 py-2 text-[12px] font-medium text-danger shadow-[0_4px_14px_rgba(31,35,40,0.08)] backdrop-blur-md transition-colors hover:bg-white active:bg-white"
              >
                <TrashIcon className="h-3.5 w-3.5" />
                删除当前图
              </button>
            ) : canSwitchImage ? (
              <button
                type="button"
                onClick={handleSwitchClick}
                className="flex items-center gap-1.5 rounded-full bg-white/80 px-3.5 py-2 text-[12px] font-medium text-leaf-700 shadow-[0_4px_14px_rgba(31,35,40,0.08)] backdrop-blur-md transition-colors hover:bg-white active:bg-white"
              >
                <SwitchIcon className="h-3.5 w-3.5" />
                切换为{effectiveMode === 'real' ? '手绘图' : '实拍图'}
              </button>
            ) : null}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={handleFileChange}
          />
        </div>

        <div className="px-5 pb-5 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <h3 className="flex min-w-0 items-center gap-2 text-[21px] font-semibold leading-[1.3] text-leaf-800">
              <span className="truncate">{bird.name}</span>
              {bird.audioUrl && (
                <button
                  type="button"
                  onClick={handlePlaySound}
                  aria-pressed={audioPlaying}
                  aria-label={
                    audioPlaying
                      ? `停止播放${bird.name}的叫声`
                      : `播放${bird.name}的叫声`
                  }
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors ${
                    audioPlaying
                      ? 'bg-leaf-700 text-white'
                      : 'bg-leaf-50 text-leaf-700 hover:bg-leaf-100 active:bg-leaf-100'
                  }`}
                >
                  <span aria-hidden="true" className="text-[12px] leading-none">
                    {audioPlaying ? '⏸' : '🔊'}
                  </span>
                </button>
              )}
            </h3>
            <div className="flex max-w-full flex-wrap items-center justify-end gap-2">
              {bird.activity?.includes('day') && (
                <DayIcon className="h-[20px] w-[20px]" title="白天活动" />
              )}
              {bird.activity?.includes('night') && (
                <NightIcon className="h-[20px] w-[20px]" title="夜间活动" />
              )}
              {bird.activity?.includes('crepuscular') && (
                <span
                  className="text-[14px] leading-none"
                  title="晨昏活动"
                  aria-label="晨昏活动"
                >
                  🌇
                </span>
              )}
              {typeof isUnlocked === 'boolean' && (
                <span
                  className={`rounded-full px-2.5 py-1 text-[12px] font-medium leading-none ${
                    isUnlocked
                      ? 'bg-success-subtle text-success'
                      : 'bg-surface-muted text-ink-soft'
                  }`}
                >
                  {isUnlocked ? '已点亮' : '未点亮'}
                </span>
              )}
              <span
                className={`rounded-full px-2.5 py-1 text-[12px] font-medium leading-none ${
                  RESIDENCY_STYLES[bird.residency] ??
                  'bg-surface-muted text-ink-soft'
                }`}
              >
                {bird.residency}
              </span>
            </div>
          </div>
          {(bird.englishName || bird.scientificName) && (
            <div className="mt-1 space-y-0.5 text-[12px] leading-[1.5] text-ink-soft">
              {bird.englishName && <p>{bird.englishName}</p>}
              {bird.scientificName && (
                <p>
                  <i>{bird.scientificName}</i>
                </p>
              )}
            </div>
          )}
          <div className="mt-3 h-px bg-leaf-700/10" />
          {bird.taxonomy?.order ? (
            <p className="mt-3 text-[13px] leading-[1.6] text-ink-soft">
              {[bird.taxonomy.order, bird.taxonomy.family, bird.taxonomy.genus]
                .filter(Boolean)
                .join(' · ')}
            </p>
          ) : (
            <p className="mt-3 text-[12px] font-medium text-ink-soft">识别特征</p>
          )}
          <p className="mt-1.5 text-[14px] leading-[1.6] text-ink-soft">
            {bird.features}
          </p>
        </div>

        <button
          type="button"
          onClick={handleClose}
          aria-label="关闭"
          className="absolute right-3 top-3 z-50 flex h-8 w-8 items-center justify-center rounded-lg bg-white/80 text-ink-soft shadow-[0_4px_14px_rgba(31,35,40,0.08)] backdrop-blur-md transition-colors hover:text-ink active:bg-white"
        >
          <CloseIcon className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}

// 鸟种选择器分类（与图鉴分类一致，不含「已点亮」）
const PICKER_CATEGORIES = [
  { id: 'all', label: '全部' },
  { id: 'city', label: '城市林地' },
  { id: 'water', label: '水边湿地' },
  { id: 'forest', label: '林地山野' },
  { id: 'raptor', label: '猛禽夜行' },
]

// 拼音首字母匹配：把 slug 切成「汉字个数」个音节，判断前若干音节首字母是否与输入一致
// 例：红嘴蓝鹊 slug=hongzuilanque，hzlq 可切分为 hong|zui|lan|que
function matchesPinyinInitials(slug, syllableCount, query) {
  if (!slug || !query || query.length > syllableCount) return false
  if (!/^[a-z]+$/.test(query)) return false

  const canSplitMemo = new Map()
  const canSplit = (start, parts) => {
    if (parts === 0) return start === slug.length
    const remaining = slug.length - start
    if (remaining < parts || remaining > parts * 6) return false
    const key = `${start}-${parts}`
    if (canSplitMemo.has(key)) return canSplitMemo.get(key)
    let ok = false
    for (let len = 1; len <= 6 && start + len <= slug.length; len += 1) {
      const segment = slug.slice(start, start + len)
      if (!/[aeiouüv]/.test(segment)) continue
      if (canSplit(start + len, parts - 1)) {
        ok = true
        break
      }
    }
    canSplitMemo.set(key, ok)
    return ok
  }

  const walkMemo = new Map()
  const walk = (start, index) => {
    if (index === query.length) return canSplit(start, syllableCount - index)
    if (slug[start] !== query[index]) return false
    const key = `${start}-${index}`
    if (walkMemo.has(key)) return walkMemo.get(key)
    let ok = false
    for (let len = 1; len <= 6 && start + len <= slug.length; len += 1) {
      const segment = slug.slice(start, start + len)
      if (!/[aeiouüv]/.test(segment)) continue
      if (walk(start + len, index + 1)) {
        ok = true
        break
      }
    }
    walkMemo.set(key, ok)
    return ok
  }

  return walk(0, 0)
}

// 匹配中文名 / 英文名 / 完整拼音片段 / 拼音首字母
function birdMatchesKeyword(bird, keyword) {
  if (!keyword) return true
  const name = bird.name ?? ''
  if (name.includes(keyword)) return true
  const english = (bird.englishName ?? bird.scientificName ?? '').toLowerCase()
  if (english.includes(keyword)) return true
  const slug = BIRD_SLUG[name] ?? ''
  if (slug.includes(keyword)) return true
  return matchesPinyinInitials(slug, name.length, keyword)
}

// 移动端友好的鸟种选择器：底部抽屉 + 搜索 + 分类筛选
function BirdPickerSheet({ value, unlocked, onSelect, onClose }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const keyword = query.trim().toLowerCase()
  const isLit = (bird) => (unlocked?.has?.(bird.id) ? 0 : 1)

  // 有关键词时忽略分类筛选，保证 119 种鸟都能被搜到
  const matched = ALL_BIRDS.filter((bird) => {
    if (keyword) return birdMatchesKeyword(bird, keyword)
    if (category === 'all') return true
    return bird.category === category
  })

  const rankOf = (bird) => {
    if (!keyword) return 0
    if (bird.name === keyword) return 0
    if (bird.name.startsWith(keyword)) return 1
    if (bird.name.includes(keyword)) return 2
    return 3
  }

  // 空搜索时优先「已点亮」，其余按中文名排序
  const results = [...matched].sort(
    (a, b) =>
      rankOf(a) - rankOf(b) ||
      isLit(a) - isLit(b) ||
      a.name.localeCompare(b.name, 'zh-Hans-CN'),
  )

  return (
    <div
      className="fixed inset-0 z-[90] flex flex-col items-center justify-end bg-black/40 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="选择鸟种"
        className="animate-fade-in flex h-[75vh] w-full max-w-[430px] flex-col overflow-hidden rounded-t-[28px] bg-[#f5f8f6]/95 shadow-[0_-18px_50px_-20px_rgba(31,35,40,0.35)] backdrop-blur-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-ink/15" />

        <header className="flex shrink-0 items-center gap-2 px-5 pb-2 pt-3">
          <h2 className="flex-1 text-[16px] font-semibold tracking-[0.04em] text-leaf-700">
            选择鸟种
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭选择鸟种"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/70 text-ink-soft shadow-[0_4px_14px_rgba(31,35,40,0.08)] backdrop-blur-md transition-colors hover:text-ink active:bg-white"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </header>

        <div className="shrink-0 px-5">
          <div className="flex items-center gap-2 rounded-2xl bg-white/85 px-3 py-2 shadow-[0_4px_16px_rgba(31,35,40,0.05)]">
            <SearchIcon className="h-4 w-4 shrink-0 text-ink-soft" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜索中文名 / 英文名 / 拼音"
              autoFocus
              className="w-full bg-transparent text-[13px] text-ink outline-none placeholder:text-ink-soft/70"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="清空搜索"
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ink/5 text-ink-soft"
              >
                <CloseIcon className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>

        <div className="hide-scrollbar mt-3 flex shrink-0 gap-2 overflow-x-auto px-5 pb-1">
          {PICKER_CATEGORIES.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={category === item.id}
              onClick={() => setCategory(item.id)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-[12px] font-medium transition-colors ${
                category === item.id
                  ? 'bg-[#e8f5e9] text-leaf-800'
                  : 'bg-white/60 text-ink-soft hover:bg-white/80'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="hide-scrollbar mt-2 flex-1 overflow-y-auto px-3 pb-8">
          <button
            type="button"
            onClick={() => onSelect('')}
            className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors ${
              value ? 'hover:bg-white/60' : 'bg-[#e8f5e9]'
            }`}
          >
            <span className="flex-1 text-[13px] text-ink-soft">未指定鸟种</span>
            {value ? (
              <span className="text-[11px] text-ink-soft/70">清除选择</span>
            ) : (
              <CheckIcon className="h-4 w-4 text-leaf-700" />
            )}
          </button>

          <div className="my-1 h-px bg-leaf-700/5" />

          {results.length === 0 ? (
            <p className="py-10 text-center text-[13px] text-ink-soft">
              没有找到匹配的鸟种
            </p>
          ) : (
            results.map((bird) => {
              const selected = bird.name === value
              return (
                <button
                  key={bird.id}
                  type="button"
                  onClick={() => onSelect(bird.name)}
                  className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors ${
                    selected ? 'bg-[#e8f5e9]' : 'hover:bg-white/60'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-ink">
                      {bird.name}
                    </p>
                    <p className="truncate text-[11px] text-ink-soft">
                      {bird.englishName || bird.scientificName || '—'} ·{' '}
                      {CATEGORY_LABEL[bird.category] ?? '其他'}
                    </p>
                  </div>
                  {selected && (
                    <CheckIcon className="h-4 w-4 shrink-0 text-leaf-700" />
                  )}
                </button>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}

// 图库图片类型选项：实拍 / 手绘
const IMAGE_TYPE_OPTIONS = [
  { value: 'real', label: '实拍' },
  { value: 'cartoon', label: '手绘' },
]

// 备份/恢复：导出或导入本地进度 + 我的图库，纯本地操作，不请求后端
const BACKUP_VERSION = 1
const PROGRESS_KEY_PREFIX = 'zhijiu.'

function BackupSheet({ onClose }) {
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState('')
  const fileInputRef = useRef(null)
  const toastTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    }
  }, [])

  const showToast = (text) => {
    setToast(text)
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    toastTimerRef.current = setTimeout(() => setToast(''), 2600)
  }

  // 收集所有本项目前缀的 localStorage 键（当前是 zhijiu.progress.v1，按前缀收集避免漏）
  const collectProgress = () => {
    const data = {}
    try {
      for (let index = 0; index < localStorage.length; index += 1) {
        const key = localStorage.key(index)
        if (key && key.startsWith(PROGRESS_KEY_PREFIX)) {
          data[key] = localStorage.getItem(key)
        }
      }
    } catch (error) {
      console.error('[备份] 读取进度失败', error)
    }
    return data
  }

  const handleExport = async () => {
    if (busy) return
    setBusy(true)
    try {
      const userImages = await getAllUserImages()
      const now = new Date()
      const pad = (value) => String(value).padStart(2, '0')
      const payload = {
        version: BACKUP_VERSION,
        exportedAt: now.toISOString(),
        localStorage: collectProgress(),
        userImages: userImages.map((record) => ({
          id: record.id,
          birdName: record.birdName,
          formLabel: record.formLabel,
          imageType: record.imageType,
          dataUrl: record.dataUrl,
          addedAt: record.addedAt,
        })),
      }
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json',
      })
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = `zhijiu-backup-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(
        now.getDate(),
      )}-${pad(now.getHours())}${pad(now.getMinutes())}.json`
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      showToast(`备份已导出（${userImages.length} 张图片）`)
    } catch (error) {
      console.error('[备份] 导出失败', error)
      showToast('导出失败，请重试')
    } finally {
      setBusy(false)
    }
  }

  const handleImportFile = async (file) => {
    if (!file || busy) return
    setBusy(true)
    try {
      const text = await file.text()
      const parsed = JSON.parse(text)
      const storage = parsed?.localStorage
      const images = parsed?.userImages
      if (
        parsed?.version !== BACKUP_VERSION ||
        !storage ||
        typeof storage !== 'object' ||
        Array.isArray(storage) ||
        !Array.isArray(images)
      ) {
        showToast('不是有效的知啾备份文件')
        return
      }
      if (!window.confirm('导入将覆盖当前进度与我的图库，是否继续？')) return

      // 1. 恢复进度相关键
      let storageCount = 0
      try {
        Object.entries(storage).forEach(([key, value]) => {
          if (typeof key === 'string' && key.startsWith(PROGRESS_KEY_PREFIX) && typeof value === 'string') {
            localStorage.setItem(key, value)
            storageCount += 1
          }
        })
      } catch (error) {
        console.error('[备份] 写入进度失败', error)
      }

      // 2. 校验图片记录，无效 dataUrl 跳过并计数
      let skipped = 0
      const valid = []
      images.forEach((record) => {
        if (!record || typeof record.dataUrl !== 'string' || !record.dataUrl.startsWith('data:image/')) {
          skipped += 1
          return
        }
        valid.push({
          id:
            typeof record.id === 'string' && record.id
              ? record.id
              : `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          birdName: typeof record.birdName === 'string' ? record.birdName : '',
          formLabel: typeof record.formLabel === 'string' ? record.formLabel : '',
          imageType: record.imageType === 'cartoon' ? 'cartoon' : 'real',
          dataUrl: record.dataUrl,
          addedAt: Number(record.addedAt) || Date.now(),
        })
      })

      // 3. 整体替换图库
      const restored = await replaceAllUserImages(valid)
      const skipText = skipped > 0 ? `，跳过 ${skipped} 张无效图片` : ''
      if (isMemoryMode()) {
        window.alert(
          `进度已恢复，图片已导入当前会话，但本地存储不可用（隐私模式），刷新后会丢失${skipText}。`,
        )
      } else {
        showToast(`已恢复 ${storageCount} 项进度、${restored} 张图片${skipText}`)
      }
      setTimeout(() => window.location.reload(), isMemoryMode() ? 0 : 700)
    } catch (error) {
      console.error('[备份] 导入失败', error)
      showToast('导入失败：文件格式不正确')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center p-6">
      <button
        type="button"
        aria-label="关闭备份菜单"
        onClick={onClose}
        className="absolute inset-0 bg-[#1f2328]/40 backdrop-blur-[2px]"
      />
      <div className="animate-fade-in relative z-10 w-[min(90%,360px)] rounded-[24px] bg-[#f7f9f7]/95 p-5 shadow-[0_24px_60px_-24px_rgba(31,35,40,0.45)] ring-1 ring-white/60 backdrop-blur-xl">
        <div className="pr-10">
          <h3 className="text-[16px] font-semibold text-leaf-800">备份 / 恢复</h3>
          <p className="mt-1 text-[12px] leading-[1.6] text-ink-soft">
            导出会把图鉴进度与我的图库打包成一个 JSON 文件，仅保存在本地。
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="关闭"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/70 text-ink-soft transition-colors hover:bg-white"
        >
          <CloseIcon className="h-4 w-4" />
        </button>
        <div className="mt-4 space-y-2">
          <button
            type="button"
            onClick={handleExport}
            disabled={busy}
            className="flex w-full items-center gap-3 rounded-2xl bg-white/85 px-4 py-3 text-left transition-colors hover:bg-white active:bg-white disabled:opacity-60"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e8f5e9] text-leaf-700">
              <BackupIcon className="h-4 w-4" />
            </span>
            <span className="min-w-0">
              <span className="block text-[14px] font-medium text-ink">导出数据</span>
              <span className="block text-[11px] leading-[1.5] text-ink-soft">
                进度 keys + 我的图库全部图片
              </span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={busy}
            className="flex w-full items-center gap-3 rounded-2xl bg-white/85 px-4 py-3 text-left transition-colors hover:bg-white active:bg-white disabled:opacity-60"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e8f5e9] text-leaf-700">
              <UploadIcon className="h-4 w-4" />
            </span>
            <span className="min-w-0">
              <span className="block text-[14px] font-medium text-ink">导入恢复</span>
              <span className="block text-[11px] leading-[1.5] text-ink-soft">
                从备份 JSON 覆盖当前进度与图库
              </span>
            </span>
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(event) => {
            handleImportFile(event.target.files?.[0])
            event.target.value = ''
          }}
        />
        {toast && (
          <div className="pointer-events-none absolute inset-x-0 -top-12 flex justify-center px-6">
            <div className="animate-fade-in rounded-full bg-black/70 px-4 py-2 text-center text-[12px] text-white">
              {toast}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// 我的图库：批量上传本地图片，逐张整理所属鸟种、形态、实拍/手绘类型，或删除
function BirdGalleryModal({ onClose, unlocked }) {
  const [images, setImages] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [notice, setNotice] = useState('')
  // 正在整理鸟种的图片 id（打开底部选择器）
  const [pickerImageId, setPickerImageId] = useState(null)
  const fileInputRef = useRef(null)
  const noticeTimerRef = useRef(null)

  useEffect(() => {
    let cancelled = false
    getAllUserImages().then((list) => {
      if (cancelled) return
      setImages(list)
      setLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current)
    }
  }, [])

  const showNotice = (text) => {
    setNotice(text)
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current)
    noticeTimerRef.current = setTimeout(() => setNotice(''), 2400)
  }

  const handleFiles = async (fileList) => {
    const picked = Array.from(fileList ?? [])
    // Windows 上部分图片（avif/heic/无扩展注册）的 file.type 为空，需按扩展名兜底
    const files = picked.filter(
      (file) =>
        file.type.startsWith('image/') ||
        /\.(jpe?g|png|webp|gif|bmp|avif|heic|heif)$/i.test(file.name ?? ''),
    )
    console.info('[图库] 选择文件', {
      total: picked.length,
      accepted: files.length,
      detail: picked.map((file) => ({
        name: file.name,
        type: file.type || '(空)',
        size: file.size,
      })),
    })
    if (files.length === 0) {
      showNotice('没有识别到图片文件，请重新选择')
      return
    }

    setUploading(true)
    const records = []
    let failed = 0
    try {
      for (let i = 0; i < files.length; i += 1) {
        try {
          const dataUrl = await compressImageToDataUrl(files[i])
          const addedAt = Date.now() + i
          records.push({
            id: `${addedAt}-${i}-${Math.random().toString(36).slice(2, 8)}`,
            birdName: '',
            formLabel: '',
            imageType: 'real',
            dataUrl,
            addedAt,
          })
        } catch (error) {
          failed += 1
          console.error('[图库] 单张图片压缩失败', files[i].name, error)
        }
      }

      if (records.length > 0) {
        await addUserImages(records)
      }

      // 不依赖内存状态：重新从 IndexedDB 读取一次并刷新列表
      const list = await getAllUserImages()
      console.info('[图库] 上传后回读数据库', {
        records: records.length,
        stored: list.length,
        ids: records.map((record) => record.id),
      })
      setImages(list)

      const saved = list.filter((item) =>
        records.some((record) => record.id === item.id),
      ).length
      if (isMemoryMode()) {
        showNotice('本地存储不可用（隐私模式？），图片仅保留在当前页面')
      } else if (saved < records.length) {
        showNotice(`有 ${records.length - saved} 张未保存成功，请查看控制台`)
      } else if (failed > 0) {
        showNotice(`已保存 ${saved} 张，${failed} 张无法读取`)
      } else {
        showNotice(`已上传 ${saved} 张，可在下方整理分类`)
      }
    } catch (error) {
      console.error('[图库] 上传流程失败', error)
      showNotice(`上传失败：${error?.message ?? '未知错误'}`)
    } finally {
      setUploading(false)
    }
  }

  const handleFileChange = (event) => {
    handleFiles(event.target.files)
    event.target.value = ''
  }

  // 分类修改：先本地更新界面，再写回 IndexedDB
  const patchImage = (id, patch) => {
    setImages((prev) =>
      prev.map((image) => (image.id === id ? { ...image, ...patch } : image)),
    )
    updateUserImage(id, patch)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('确定删除这张图片吗？')) return
    await deleteUserImage(id)
    setImages((prev) => prev.filter((image) => image.id !== id))
  }

  const formOptionsOf = (birdName) =>
    BIRDS_BY_NAME.get(birdName)?.forms?.map((form) => form.label) ?? []

  return (
    <div className="fixed inset-0 z-[80] flex items-stretch justify-center bg-[#1f2328]/45 backdrop-blur-[2px] sm:items-center sm:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="我的图库"
        className="animate-fade-in relative flex h-full w-full max-w-[430px] flex-col overflow-hidden bg-[#f5f8f6] sm:h-[calc(100dvh-3rem)] sm:max-h-[900px] sm:rounded-[2rem] sm:shadow-[0_28px_70px_-24px_rgba(46,79,74,0.4)]"
      >
        <header className="flex shrink-0 items-center gap-2 bg-[#f7f9f8]/80 px-4 py-3 shadow-[0_1px_0_rgba(46,79,74,0.05)] backdrop-blur-xl">
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-[18px] font-semibold tracking-[0.06em] text-leaf-700">
              我的图库
            </h2>
            <p className="mt-0.5 text-[11px] text-ink-soft">
              仅保存在本机浏览器 · 共 {images.length} 张
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭我的图库"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/70 text-ink-soft shadow-[0_4px_14px_rgba(31,35,40,0.08)] backdrop-blur-md transition-colors hover:text-ink active:bg-white"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </header>

        <div className="shrink-0 px-5 pt-4">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            aria-busy={uploading}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#2e4f4a] px-4 py-3 text-[13px] font-medium text-white shadow-[0_8px_20px_-10px_rgba(46,79,74,0.6)] transition-colors hover:bg-[#223d39] active:scale-[0.99] disabled:opacity-60"
          >
            <UploadIcon className="h-4 w-4" />
            {uploading ? '上传中…' : '批量上传图片'}
          </button>
        </div>

        <div className="hide-scrollbar flex-1 space-y-3 overflow-y-auto px-5 pb-8 pt-3">
          {loading ? (
            <p className="mt-10 text-center text-[13px] text-ink-soft">加载中…</p>
          ) : images.length === 0 ? (
            <div className="mt-12 flex flex-col items-center gap-3 px-6 text-center">
              <GalleryIcon className="h-10 w-10 text-leaf-500/40" />
              <p className="text-[13px] leading-[1.7] text-ink-soft">
                还没有上传图片。点上方按钮批量上传，
                <br />
                上传后可在这里整理鸟种、形态与实拍/手绘类型。
              </p>
            </div>
          ) : (
            images.map((image) => {
              const formOptions = formOptionsOf(image.birdName)
              const imageType = image.imageType ?? 'real'
              return (
                <div
                  key={image.id}
                  className="flex gap-3 rounded-2xl bg-white/80 p-2.5 shadow-[0_4px_20px_rgba(0,0,0,0.03)]"
                >
                  <img
                    src={image.dataUrl}
                    alt={`${image.birdName || '未指定鸟种'}上传图`}
                    className="h-[104px] w-[104px] shrink-0 rounded-xl bg-white object-cover"
                  />
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPickerImageId(image.id)}
                      aria-label="所属鸟种"
                      className="flex w-full items-center gap-1.5 rounded-lg bg-leaf-50 px-2 py-1.5 text-left transition-colors hover:bg-white/70"
                    >
                      <span
                        className={`min-w-0 flex-1 truncate text-[12px] ${
                          image.birdName ? 'text-ink' : 'text-ink-soft'
                        }`}
                      >
                        {image.birdName || '未指定鸟种'}
                      </span>
                      <ChevronDownIcon className="h-3.5 w-3.5 shrink-0 text-ink-soft" />
                    </button>

                    <select
                      value={formOptions.includes(image.formLabel) ? image.formLabel : ''}
                      onChange={(event) =>
                        patchImage(image.id, { formLabel: event.target.value })
                      }
                      disabled={formOptions.length === 0}
                      aria-label="形态"
                      className="w-full rounded-lg bg-leaf-50 px-2 py-1.5 text-[12px] text-ink outline-none disabled:opacity-50"
                    >
                      <option value="">默认形态</option>
                      {formOptions.map((optionLabel) => (
                        <option key={optionLabel} value={optionLabel}>
                          {optionLabel}
                        </option>
                      ))}
                    </select>

                    <div className="flex items-center justify-between gap-2">
                      <div className="flex overflow-hidden rounded-lg bg-leaf-50">
                        {IMAGE_TYPE_OPTIONS.map((option) => (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() =>
                              patchImage(image.id, { imageType: option.value })
                            }
                            aria-pressed={imageType === option.value}
                            className={`px-2.5 py-1 text-[11px] font-medium transition-colors ${
                              imageType === option.value
                                ? 'bg-[#e8f5e9] text-leaf-800'
                                : 'text-ink-soft'
                            }`}
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDelete(image.id)}
                        className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-danger transition-colors hover:bg-danger-subtle"
                      >
                        <TrashIcon className="h-3.5 w-3.5" />
                        删除
                      </button>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleFileChange}
        />

        {notice && (
          <div className="pointer-events-none absolute inset-x-0 bottom-6 z-10 flex justify-center px-6">
            <div className="animate-fade-in rounded-full bg-black/70 px-4 py-2 text-[12px] text-white">
              {notice}
            </div>
          </div>
        )}
      </div>

      {pickerImageId && (
        <BirdPickerSheet
          value={
            images.find((image) => image.id === pickerImageId)?.birdName ?? ''
          }
          unlocked={unlocked}
          onSelect={(birdName) => {
            // 切换鸟种时清空原形态，避免形态不属于新鸟种
            patchImage(pickerImageId, { birdName, formLabel: '' })
            setPickerImageId(null)
          }}
          onClose={() => setPickerImageId(null)}
        />
      )}
    </div>
  )
}

function ResultPage({
  level,
  levelBirds,
  correctCount,
  total,
  unlocked,
  onOpenDex,
  onRetry,
  onAdvance,
  onHome,
}) {
  const levelId = level.id
  const passed = correctCount >= PASS_THRESHOLD
  const unlockedBirdsInLevel = levelBirds.filter((bird) =>
    unlocked.has(bird.id),
  )

  let title
  let subtitle
  let primaryLabel
  let primaryAction
  if (levelId === 'beginner' && passed) {
    title = '🎉 恭喜通过入门挑战！'
    subtitle = `你答对了 ${correctCount} 题，已解锁进阶挑战。`
    primaryLabel = '进入进阶挑战'
    primaryAction = onAdvance
  } else if (levelId === 'beginner') {
    title = '还需要多加练习哦～'
    subtitle = `你答对了 ${correctCount} 题，再试一次吧！`
    primaryLabel = '重新挑战入门'
    primaryAction = onRetry
  } else if (levelId === 'advanced' && passed) {
    title = '🎉 恭喜通过进阶挑战！'
    subtitle = `你答对了 ${correctCount} 题，已解锁大师挑战。`
    primaryLabel = '进入大师挑战'
    primaryAction = onAdvance
  } else if (levelId === 'advanced') {
    title = '还需要多加练习哦～'
    subtitle = `你答对了 ${correctCount} 题，再试一次吧！`
    primaryLabel = '重新挑战进阶'
    primaryAction = onRetry
  } else {
    title = '大师挑战完成！🦉'
    subtitle = `你答对了 ${correctCount} 题，已经很厉害了！`
    primaryLabel = '再玩一次大师'
    primaryAction = onRetry
  }

  return (
    <div className="flex h-full flex-col overflow-y-auto overflow-x-hidden px-6 pb-8 pt-10">
      <div className="relative flex flex-1 flex-col items-center justify-center text-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-10 h-48 w-48 rounded-full bg-leaf-100/70"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 bottom-0 h-40 w-40 rounded-full bg-leaf-50"
        />

        <div
          className={`relative flex h-20 w-20 items-center justify-center rounded-full text-[36px] leading-none ${
            passed ? 'bg-leaf-100' : 'bg-[#fdf3f0]'
          }`}
        >
          {passed ? '🎉' : levelId === 'master' ? '🦉' : '💪'}
        </div>
        <h1 className="relative mt-6 text-[26px] font-semibold tracking-[0.02em] text-ink">
          {title}
        </h1>
        <p className="relative mt-2 text-[15px] leading-[1.6] text-ink-soft">
          {subtitle}
        </p>

        <div className="relative mt-7 w-full rounded-3xl border border-leaf-100 bg-leaf-50/70 px-6 py-6">
          <p className="text-[14px] text-ink-soft">本次共答对</p>
          <p className="mt-1.5 flex items-baseline justify-center gap-1.5">
            <span className="text-[44px] font-semibold leading-none text-leaf-600">
              {correctCount}
            </span>
            <span className="text-[15px] text-ink-soft">/ {total} 题</span>
          </p>
          <p className="mt-3 text-[13px] text-ink-soft/80">
            本关已点亮 {unlockedBirdsInLevel.length} / {levelBirds.length} 种鸟 ·
            图鉴累计 {unlocked.size} / {TOTAL_BIRDS}
          </p>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-3">
        <button
          type="button"
          onClick={primaryAction}
          className="w-full rounded-xl bg-leaf-700 px-6 py-4 text-[17px] font-medium text-white shadow-none transition-colors hover:bg-leaf-600 active:bg-leaf-600"
        >
          {primaryLabel}
        </button>
        <button
          type="button"
          onClick={onOpenDex}
          className="w-full rounded-2xl border border-leaf-200 bg-white px-6 py-4 text-[17px] font-medium text-leaf-700 transition-colors active:bg-leaf-50"
        >
          查看我的图鉴
        </button>
        <button
          type="button"
          onClick={onHome}
          className="mx-auto mt-1 px-4 py-1 text-[13px] text-ink-soft transition-colors active:text-ink"
        >
          返回首页
        </button>
      </div>
    </div>
  )
}

export default function App() {
  const [page, setPage] = useState('home')
  const [initialProgress] = useState(loadProgress)
  const [unlocked, setUnlocked] = useState(initialProgress.unlocked)
  const [sessionQuestions, setSessionQuestions] = useState([])
  const [sessionLevelId, setSessionLevelId] = useState(null)
  const [lastSessionScore, setLastSessionScore] = useState({
    correct: 0,
    total: QUESTIONS_PER_LEVEL,
  })
  const [passedBeginner, setPassedBeginner] = useState(
    initialProgress.passedBeginner,
  )
  const [passedAdvanced, setPassedAdvanced] = useState(
    initialProgress.passedAdvanced,
  )
  const [levelNotice, setLevelNotice] = useState('')

  const sessionLevel = sessionLevelId ? LEVELS_BY_ID[sessionLevelId] : null

  // 进度变化即写回 localStorage；隐私模式等写入失败时静默降级为仅内存保存
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ unlocked: [...unlocked], passedBeginner, passedAdvanced }),
      )
    } catch {
      // ignore
    }
  }, [unlocked, passedBeginner, passedAdvanced])

  function resetProgress() {
    if (!window.confirm('确定要清空图鉴收集进度吗？此操作不可恢复。')) return
    setUnlocked(new Set())
    setPassedBeginner(false)
    setPassedAdvanced(false)
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore
    }
  }

  function handleCorrect(birdId) {
    setUnlocked((prev) => {
      if (prev.has(birdId)) return prev
      const next = new Set(prev)
      next.add(birdId)
      return next
    })
  }

  useEffect(() => {
    if (!levelNotice) return
    const timer = setTimeout(() => setLevelNotice(''), 2400)
    return () => clearTimeout(timer)
  }, [levelNotice])

  function startLevel(levelId) {
    const questions = buildSessionQuestions(levelId, unlocked)
    if (questions.length === 0) {
      setLevelNotice('该关卡题库准备中，敬请期待')
      return
    }
    setSessionQuestions(questions)
    setSessionLevelId(levelId)
    setPage('quiz')
  }

  function handleQuizFinish(correct, total) {
    setLastSessionScore({ correct, total })
    if (correct >= PASS_THRESHOLD) {
      if (sessionLevelId === 'beginner') setPassedBeginner(true)
      if (sessionLevelId === 'advanced') setPassedAdvanced(true)
    }
    setPage('result')
  }

  return (
    <PhoneFrame>
      {page === 'home' && (
        <HomePage
          onStartLevel={startLevel}
          onOpenDex={() => setPage('dex')}
          onOpenAbout={() => setPage('about')}
          passedBeginner={passedBeginner}
          passedAdvanced={passedAdvanced}
          unlocked={unlocked}
        />
      )}
      {page === 'quiz' && sessionLevel && (
        <QuizPage
          key={`${sessionLevelId}-${sessionQuestions[0]?.id ?? 'empty'}`}
          questions={sessionQuestions}
          level={sessionLevel}
          unlocked={unlocked}
          onBack={() => setPage('home')}
          onFinish={handleQuizFinish}
          onCorrect={handleCorrect}
        />
      )}
      {page === 'result' && sessionLevel && (
        <ResultPage
          level={sessionLevel}
          levelBirds={quizBirdsByLevel[sessionLevel.id]}
          correctCount={lastSessionScore.correct}
          total={lastSessionScore.total}
          unlocked={unlocked}
          onOpenDex={() => setPage('dex')}
          onRetry={() => startLevel(sessionLevel.id)}
          onAdvance={() =>
            startLevel(sessionLevel.id === 'beginner' ? 'advanced' : 'master')
          }
          onHome={() => setPage('home')}
        />
      )}
      {page === 'dex' && (
        <DexPage
          onBack={() => setPage('home')}
          unlocked={unlocked}
          onReset={resetProgress}
        />
      )}
      {page === 'about' && <AboutPage onBack={() => setPage('home')} />}

      {levelNotice && (
        <div className="pointer-events-none absolute inset-x-0 bottom-8 z-50 flex justify-center px-6">
          <div className="animate-fade-in rounded-full bg-black/70 px-4 py-2 text-[13px] text-white">
            {levelNotice}
          </div>
        </div>
      )}
    </PhoneFrame>
  )
}
