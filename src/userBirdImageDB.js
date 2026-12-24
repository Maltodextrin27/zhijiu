// 用户上传图片的本地图库：仅保存在当前浏览器的 IndexedDB 中，不上传服务器
// 记录结构：{ id, birdName, formLabel, imageType, dataUrl, addedAt }
// 说明：
// 1. dataUrl 是压缩后持久化的 base64 字符串，不是 URL.createObjectURL 的临时地址
// 2. 不在全局常驻连接：每次操作临时 open，事务结束后立刻 close
// 3. open 超时 / 隐私模式不可用时，降级为内存存储并在控制台与界面提示
import { allBirds } from './data.js'

const DB_NAME = 'zhijiu_user_images'
const STORE_NAME = 'bird_images'
const DB_VERSION = 2
const MAX_EDGE = 1200
const QUALITY = 0.8
const OPEN_TIMEOUT_MS = 12000
const BLOCKED_MESSAGE = '请关闭其他同源标签页后重试'
const TIMEOUT_MESSAGE = '数据库打开超时，请关闭其他同源标签页后重试'
const FALLBACK_MESSAGE = '当前浏览器环境不支持本地存储或处于隐私模式'
const LOG = '[图库]'

// 当前临时连接（每次操作结束即关闭，正常情况下为 null）
let activeConnection = null
// 降级开关与内存存储
let memoryMode = false
const memoryStore = new Map()

// v1（按鸟 id 存数组）→ v2（扁平记录）迁移用：鸟类 id 反查名称
const BIRD_NAME_BY_ID = new Map(allBirds.map((bird) => [bird.id, bird.name]))

export function isMemoryMode() {
  return memoryMode
}

function closeActiveConnection() {
  if (!activeConnection) return
  try {
    activeConnection.close()
    console.info(`${LOG} 已关闭上一次数据库连接`)
  } catch (error) {
    console.warn(`${LOG} 关闭旧连接失败`, error)
  }
  activeConnection = null
}

function createStore(db) {
  const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' })
  store.createIndex('birdName', 'birdName')
  return store
}

function rebuildStore(db) {
  if (db.objectStoreNames.contains(STORE_NAME)) {
    db.deleteObjectStore(STORE_NAME)
  }
  createStore(db)
}

// 旧版数据（按鸟 id 存图片数组）迁移成扁平记录，主键统一为字符串 id
function upgradeDatabase(db, tx, oldVersion) {
  if (!db.objectStoreNames.contains(STORE_NAME)) {
    createStore(db)
    console.info(`${LOG} 已创建对象仓库`, STORE_NAME, '（keyPath: id）')
    return
  }

  // 已是新结构时不处理，避免误删已有记录
  if (oldVersion >= 2) {
    console.info(`${LOG} 仓库结构已是最新，跳过迁移`)
    return
  }

  console.info(`${LOG} 检测到旧版仓库，开始迁移`, STORE_NAME)
  const migrated = []
  const cursorRequest = tx.objectStore(STORE_NAME).openCursor()

  cursorRequest.onsuccess = () => {
    const cursor = cursorRequest.result
    if (cursor) {
      const birdName = BIRD_NAME_BY_ID.get(String(cursor.key)) ?? ''
      if (Array.isArray(cursor.value)) {
        cursor.value.forEach((img, index) => {
          if (!img?.dataUrl) return
          migrated.push({
            id: String(
              img.id ?? `${cursor.key}-${img.addedAt ?? Date.now()}-${index}`,
            ),
            birdName,
            formLabel: '',
            imageType: 'real',
            dataUrl: img.dataUrl,
            addedAt: img.addedAt ?? Date.now(),
          })
        })
      }
      cursor.continue()
      return
    }
    try {
      if (db.objectStoreNames.contains(STORE_NAME)) {
        db.deleteObjectStore(STORE_NAME)
      }
      const store = createStore(db)
      migrated.forEach((record) => store.put(record))
      console.info(`${LOG} 旧数据迁移完成，共`, migrated.length, '条')
    } catch (error) {
      console.error(`${LOG} 迁移失败，尝试重建空仓库`, error)
      try {
        rebuildStore(db)
      } catch (inner) {
        console.error(`${LOG} 重建仓库失败，升级事务将回滚`, inner)
        throw inner
      }
    }
  }

  cursorRequest.onerror = () => {
    console.error(`${LOG} 读取旧数据失败，重建空仓库`, cursorRequest.error)
    try {
      rebuildStore(db)
    } catch (error) {
      console.error(`${LOG} 重建仓库失败`, error)
    }
  }
}

// 一次性打开：成功 resolve 连接，失败/阻塞/超时 reject（带 code 便于区分处理）
function openDatabase(version = DB_VERSION) {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(Object.assign(new Error(FALLBACK_MESSAGE), { code: 'unsupported' }))
      return
    }

    // 打开前先确保没有遗留连接
    closeActiveConnection()

    console.info(`${LOG} 打开数据库`, DB_NAME, 'version', version)
    let request
    try {
      request = indexedDB.open(DB_NAME, version)
    } catch (error) {
      console.error(`${LOG} indexedDB.open 抛错`, error)
      reject(Object.assign(error, { code: 'open-error' }))
      return
    }

    let settled = false
    let timer = null

    // 已经失败但请求稍后成功时，把连接关掉，避免占用
    const closeWhenOpened = () => {
      request.onsuccess = () => {
        try {
          request.result.close()
          console.info(`${LOG} 已关闭迟到的数据库连接`)
        } catch {
          // ignore
        }
      }
    }

    const settle = (fn, value) => {
      if (settled) return
      settled = true
      if (timer) clearTimeout(timer)
      fn(value)
    }

    timer = setTimeout(() => {
      console.error(`${LOG} 数据库打开超时`, `${OPEN_TIMEOUT_MS}ms`)
      closeWhenOpened()
      settle(
        reject,
        Object.assign(new Error(TIMEOUT_MESSAGE), { code: 'open-timeout' }),
      )
    }, OPEN_TIMEOUT_MS)

    request.onupgradeneeded = (event) => {
      console.info(`${LOG} 数据库升级`, {
        oldVersion: event.oldVersion,
        newVersion: event.newVersion,
      })
      try {
        upgradeDatabase(request.result, request.transaction, event.oldVersion)
      } catch (error) {
        console.error(`${LOG} 升级过程异常`, error)
      }
    }

    request.onsuccess = () => {
      const db = request.result
      activeConnection = db
      db.onversionchange = () => {
        console.warn(`${LOG} 数据库版本变更，关闭当前连接`)
        try {
          db.close()
        } catch {
          // ignore
        }
        if (activeConnection === db) activeConnection = null
      }
      console.info(`${LOG} 数据库已打开`, {
        version: db.version,
        stores: Array.from(db.objectStoreNames),
      })
      settle(resolve, db)
    }

    request.onerror = () => {
      console.error(`${LOG} 数据库打开失败`, request.error)
      settle(
        reject,
        Object.assign(request.error ?? new Error('数据库打开失败'), {
          code: 'open-error',
        }),
      )
    }

    request.onblocked = () => {
      console.warn(`${LOG} 数据库升级被其它标签页阻塞：${BLOCKED_MESSAGE}`)
      closeWhenOpened()
      settle(reject, Object.assign(new Error(BLOCKED_MESSAGE), { code: 'blocked' }))
    }
  })
}

// 取得可用连接并确保对象仓库存在；缺失时升一个版本自动补建
async function acquireDatabase() {
  let db = await openDatabase()
  if (db.objectStoreNames.contains(STORE_NAME)) return db

  console.warn(`${LOG} 数据库缺少对象仓库，尝试自动修复`, {
    version: db.version,
    stores: Array.from(db.objectStoreNames),
  })
  const nextVersion = Math.max(db.version, DB_VERSION) + 1
  try {
    db.close()
  } catch {
    // ignore
  }
  activeConnection = null
  db = await openDatabase(nextVersion)
  if (!db.objectStoreNames.contains(STORE_NAME)) {
    throw new Error('对象仓库创建失败')
  }
  console.info(`${LOG} 数据库修复完成`, Array.from(db.objectStoreNames))
  return db
}

// 每次操作：临时 open → 执行 → finally 立刻 close
async function withDatabase(run) {
  if (memoryMode) return run(null)

  let db = null
  try {
    db = await acquireDatabase()
  } catch (error) {
    console.error(`${LOG} 获取数据库连接失败`, error)
    // 只有浏览器真正禁用 IndexedDB 或 open 报错时才降级为内存存储；
    // blocked / 超时属于多标签页占用，直接提示用户处理，不降级。
    if (error?.code === 'unsupported' || error?.code === 'open-error') {
      memoryMode = true
      console.warn(`${LOG} ${FALLBACK_MESSAGE}，已降级为内存存储`)
      return run(null)
    }
    throw error
  }

  try {
    return await run(db)
  } finally {
    try {
      db.close()
      console.info(`${LOG} 已关闭本次连接`)
    } catch {
      // ignore
    }
    if (activeConnection === db) activeConnection = null
  }
}

function memoryGetAll() {
  const list = Array.from(memoryStore.values())
  list.sort((a, b) => (a.addedAt ?? 0) - (b.addedAt ?? 0))
  return list
}

function readAll(store) {
  return new Promise((resolve, reject) => {
    const request = store.getAll()
    request.onsuccess = () => {
      const list = Array.isArray(request.result) ? request.result : []
      resolve(list.sort((a, b) => (a.addedAt ?? 0) - (b.addedAt ?? 0)))
    }
    request.onerror = () => {
      console.error(`${LOG} 读取全部图片失败`, request.error)
      reject(request.error ?? new Error('读取失败'))
    }
  })
}

// 图库全部图片（按上传时间正序）
export async function getAllUserImages() {
  try {
    return await withDatabase(async (db) => {
      if (!db) return memoryGetAll()
      const tx = db.transaction(STORE_NAME, 'readonly')
      const list = await readAll(tx.objectStore(STORE_NAME))
      console.info(`${LOG} 读取图库完成，共`, list.length, '条')
      return list
    })
  } catch (error) {
    console.error(`${LOG} getAllUserImages 失败`, error)
    return memoryMode ? memoryGetAll() : []
  }
}

// 某只鸟的全部图片（按上传时间正序）
export async function getBirdUserImages(birdName) {
  try {
    return await withDatabase(async (db) => {
      if (!db) {
        return memoryGetAll().filter((record) => record.birdName === birdName)
      }
      const tx = db.transaction(STORE_NAME, 'readonly')
      const request = tx.objectStore(STORE_NAME).getAll()
      const list = await new Promise((resolve, reject) => {
        request.onsuccess = () => {
          const result = Array.isArray(request.result) ? request.result : []
          resolve(
            result
              .filter((record) => record.birdName === birdName)
              .sort((a, b) => (a.addedAt ?? 0) - (b.addedAt ?? 0)),
          )
        }
        request.onerror = () => {
          console.error(`${LOG} 读取该鸟图片失败`, birdName, request.error)
          reject(request.error ?? new Error('读取失败'))
        }
      })
      console.info(`${LOG} 读取「${birdName}」的图片`, list.length, '条')
      return list
    })
  } catch (error) {
    console.error(`${LOG} getBirdUserImages 失败`, birdName, error)
    return memoryMode ? memoryGetAll().filter((r) => r.birdName === birdName) : []
  }
}

// 批量写入图片记录；失败会抛错，由调用方提示用户
export async function addUserImages(records) {
  if (!records?.length) {
    console.warn(`${LOG} 没有可写入的记录`)
    return 0
  }

  return withDatabase(async (db) => {
    if (!db) {
      records.forEach((record) => memoryStore.set(record.id, record))
      console.warn(`${LOG} 已写入内存存储（刷新会丢失）`, records.length, '条')
      return records.length
    }

    return new Promise((resolve, reject) => {
      let tx
      try {
        tx = db.transaction(STORE_NAME, 'readwrite')
      } catch (error) {
        console.error(`${LOG} 创建写事务失败（仓库可能不存在）`, error)
        reject(error)
        return
      }

      tx.oncomplete = () => {
        console.info(`${LOG} 写入事务完成`, records.map((record) => record.id))
        resolve(records.length)
      }
      tx.onerror = () => {
        console.error(`${LOG} 写入事务出错`, tx.error)
        reject(tx.error ?? new Error('写入事务出错'))
      }
      tx.onabort = () => {
        console.error(`${LOG} 写入事务被中止`, tx.error)
        reject(tx.error ?? new Error('写入事务被中止'))
      }

      const store = tx.objectStore(STORE_NAME)
      records.forEach((record) => {
        console.log(`${LOG} 写入记录`, {
          id: record.id,
          birdName: record.birdName,
          formLabel: record.formLabel,
          imageType: record.imageType,
          dataUrlLength: record.dataUrl?.length ?? 0,
          dataUrlPrefix: record.dataUrl?.slice(0, 30),
        })
        const request = store.put(record)
        request.onsuccess = () => console.log(`${LOG} 写入成功`, record.id)
        request.onerror = () =>
          console.error(`${LOG} 写入失败`, record.id, request.error)
      })

      const countRequest = store.count()
      countRequest.onsuccess = () =>
        console.info(`${LOG} 写入后仓库记录数`, countRequest.result)
    })
  })
}

// 更新单张图片（所属鸟种 / 形态 / 实拍手绘类型等）
export async function updateUserImage(id, patch) {
  try {
    await withDatabase(async (db) => {
      if (!db) {
        const current = memoryStore.get(id)
        if (current) memoryStore.set(id, { ...current, ...patch })
        return
      }
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite')
        const store = tx.objectStore(STORE_NAME)
        const request = store.get(id)
        request.onsuccess = () => {
          const current = request.result
          if (!current) {
            console.warn(`${LOG} 更新时未找到记录`, id)
            return
          }
          const putRequest = store.put({ ...current, ...patch })
          putRequest.onerror = () =>
            console.error(`${LOG} 更新写入失败`, id, putRequest.error)
        }
        request.onerror = () => {
          console.error(`${LOG} 更新读取失败`, id, request.error)
          reject(request.error ?? new Error('读取失败'))
        }
        tx.oncomplete = () => {
          console.info(`${LOG} 更新成功`, id, patch)
          resolve()
        }
        tx.onerror = () => {
          console.error(`${LOG} 更新事务出错`, id, tx.error)
          reject(tx.error ?? new Error('更新失败'))
        }
        tx.onabort = () => {
          console.error(`${LOG} 更新事务被中止`, id, tx.error)
          reject(tx.error ?? new Error('更新被中止'))
        }
      })
    })
  } catch (error) {
    console.error(`${LOG} updateUserImage 失败`, id, error)
  }
}

// 用备份数据整体替换图库：先清空再写入，保证与备份完全一致
export async function replaceAllUserImages(records) {
  const list = Array.isArray(records) ? records.filter((record) => record?.id) : []

  return withDatabase(async (db) => {
    if (!db) {
      memoryStore.clear()
      list.forEach((record) => memoryStore.set(record.id, record))
      console.warn(`${LOG} 已整体替换内存图库（刷新会丢失）`, list.length, '条')
      return list.length
    }

    return new Promise((resolve, reject) => {
      let tx
      try {
        tx = db.transaction(STORE_NAME, 'readwrite')
      } catch (error) {
        console.error(`${LOG} 创建导入事务失败`, error)
        reject(error)
        return
      }
      tx.oncomplete = () => {
        console.info(`${LOG} 导入事务完成，共`, list.length, '条')
        resolve(list.length)
      }
      tx.onerror = () => {
        console.error(`${LOG} 导入事务出错`, tx.error)
        reject(tx.error ?? new Error('导入事务出错'))
      }
      tx.onabort = () => {
        console.error(`${LOG} 导入事务被中止`, tx.error)
        reject(tx.error ?? new Error('导入事务被中止'))
      }

      const store = tx.objectStore(STORE_NAME)
      store.clear()
      list.forEach((record) => store.put(record))
    })
  })
}

export async function deleteUserImage(id) {
  try {
    await withDatabase(async (db) => {
      if (!db) {
        memoryStore.delete(id)
        return
      }
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite')
        tx.objectStore(STORE_NAME).delete(id)
        tx.oncomplete = () => {
          console.info(`${LOG} 删除成功`, id)
          resolve()
        }
        tx.onerror = () => {
          console.error(`${LOG} 删除事务出错`, id, tx.error)
          reject(tx.error ?? new Error('删除失败'))
        }
        tx.onabort = () => {
          console.error(`${LOG} 删除事务被中止`, id, tx.error)
          reject(tx.error ?? new Error('删除被中止'))
        }
      })
    })
  } catch (error) {
    console.error(`${LOG} deleteUserImage 失败`, id, error)
  }
}

// 用 Canvas 等比压缩到最长边不超过 1200px，导出 webp（不支持时回退 jpeg）
export function compressImageToDataUrl(file) {
  return new Promise((resolve, reject) => {
    console.info(`${LOG} 开始压缩`, {
      name: file?.name,
      type: file?.type || '(空)',
      size: file?.size,
    })
    const objectUrl = URL.createObjectURL(file)
    const img = new Image()
    let timer = null
    const cleanup = () => {
      if (timer) clearTimeout(timer)
      URL.revokeObjectURL(objectUrl)
    }
    timer = setTimeout(() => {
      console.error(`${LOG} 图片解码超时（格式可能不受支持）`, file?.name)
      cleanup()
      reject(new Error('image-decode-timeout'))
    }, 15000)

    img.onload = () => {
      try {
        const naturalWidth = img.naturalWidth || img.width
        const naturalHeight = img.naturalHeight || img.height
        const maxSide = Math.max(naturalWidth, naturalHeight) || 1
        const scale = Math.min(1, MAX_EDGE / maxSide)
        const width = Math.max(1, Math.round(naturalWidth * scale))
        const height = Math.max(1, Math.round(naturalHeight * scale))

        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          cleanup()
          console.error(`${LOG} 无法获取 canvas 2d 上下文`)
          reject(new Error('canvas-unsupported'))
          return
        }
        // 先铺白底：避免透明区域导出 jpeg 时变黑，同时与弹窗浅色背景一致
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, width, height)
        ctx.drawImage(img, 0, 0, width, height)

        let dataUrl = canvas.toDataURL('image/webp', QUALITY)
        if (!dataUrl.startsWith('data:image/webp')) {
          dataUrl = canvas.toDataURL('image/jpeg', QUALITY)
        }
        cleanup()
        console.info(`${LOG} 压缩完成`, {
          from: `${naturalWidth}x${naturalHeight}`,
          to: `${width}x${height}`,
          dataUrlLength: dataUrl.length,
          dataUrlPrefix: dataUrl.slice(0, 30),
        })
        resolve(dataUrl)
      } catch (error) {
        cleanup()
        console.error(`${LOG} 压缩异常`, error)
        reject(error)
      }
    }

    img.onerror = () => {
      cleanup()
      console.error(`${LOG} 图片解码失败（浏览器不支持该格式）`, {
        name: file?.name,
        type: file?.type || '(空)',
      })
      reject(new Error('image-decode-failed'))
    }

    img.src = objectUrl
  })
}
