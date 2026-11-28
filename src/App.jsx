import { useEffect, useRef, useState } from 'react'
import { birdsData } from './data.js'

const TOTAL_BIRDS = birdsData.length

const ALL_QUESTIONS = birdsData.flatMap((bird) =>
  bird.questions.map((question) => ({
    ...question,
    birdId: bird.id,
    birdName: bird.name,
  })),
)

const QUESTION_TYPE_LABELS = {
  sound: '听声辨鸟',
  appearance: '看形识鸟',
}

// public 下的图片需带上 Vite base（部署到 GitHub Pages 时为 /zhijiu/）
const assetUrl = (path) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`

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

function PhoneFrame({ children }) {
  return (
    <div className="min-h-[100dvh] w-full overflow-x-hidden bg-[#1f2421] sm:flex sm:items-center sm:justify-center sm:p-6">
      <div className="relative mx-auto flex h-[100dvh] w-full max-w-[430px] flex-col overflow-hidden bg-white sm:h-[calc(100dvh-3rem)] sm:max-h-[900px] sm:rounded-[2rem] sm:shadow-[0_28px_70px_-20px_rgba(0,0,0,0.75)] sm:ring-1 sm:ring-white/10">
        {children}
      </div>
    </div>
  )
}

function ScreenHeader({ title, subtitle, onBack, progress, total }) {
  return (
    <header className="shrink-0 border-b border-leaf-100 bg-white/95 px-4 py-3">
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
            <h2 className="truncate text-[16px] font-semibold text-ink">{title}</h2>
            <span className="shrink-0 text-[13px] text-ink-soft">{subtitle}</span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-leaf-100">
            <div
              className="h-full rounded-full bg-leaf-500 transition-[width] duration-300"
              style={{ width: `${(progress / total) * 100}%` }}
            />
          </div>
        </div>
      </div>
    </header>
  )
}

function HomePage({ onStart, onOpenDex }) {
  return (
    <div className="flex h-full flex-col overflow-y-auto overflow-x-hidden px-6 pb-8 pt-8">
      <div className="relative flex flex-1 flex-col justify-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-14 h-52 w-52 rounded-full bg-leaf-100/70"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-28 bottom-4 h-44 w-44 rounded-full bg-leaf-50"
        />

        <div className="relative">
          <div className="flex items-center gap-2.5 text-leaf-600">
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-leaf-100">
              <BirdIcon className="h-5 w-5" />
            </span>
            <span className="text-[13px] font-medium tracking-[0.08em] text-ink-soft">
              杭州常见鸟类
            </span>
          </div>

          <h1 className="mt-8 text-[56px] font-semibold leading-[1.15] tracking-[0.06em] text-ink">
            知啾
          </h1>
          <p className="mt-4 text-[17px] leading-[1.6] text-ink-soft">
            三分钟认识身边的鸟
          </p>
          <p className="mt-2 text-[13px] leading-[1.6] text-ink-soft/80">
            共 {TOTAL_BIRDS} 种鸟类，每答对一题点亮一只
          </p>
        </div>
      </div>

      <div className="mt-10 flex flex-col gap-3">
        <button
          type="button"
          onClick={onStart}
          className="w-full rounded-2xl bg-leaf-500 px-6 py-4 text-[17px] font-medium text-white shadow-[0_8px_20px_-8px_rgba(79,138,97,0.9)] transition-colors active:bg-leaf-600"
        >
          开始挑战
        </button>
        <button
          type="button"
          onClick={onOpenDex}
          className="w-full rounded-2xl border border-leaf-200 bg-white px-6 py-4 text-[17px] font-medium text-leaf-700 transition-colors active:bg-leaf-50"
        >
          我的图鉴
        </button>
      </div>

      <p className="mt-6 text-center text-[12px] text-ink-soft/70">
        知啾 · 鸟类识别入门 Demo
      </p>
    </div>
  )
}

function QuizPage({ onBack, onFinish, onCorrect }) {
  const [qIndex, setQIndex] = useState(0)
  const [selected, setSelected] = useState(null)
  const [playing, setPlaying] = useState(false)
  const [soundToastKey, setSoundToastKey] = useState(0)
  const scrollRef = useRef(null)

  const question = ALL_QUESTIONS[qIndex]
  const answered = selected !== null
  const isCorrect = selected === question.answerIndex
  const isLast = qIndex === ALL_QUESTIONS.length - 1

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
  }, [qIndex])

  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => setPlaying(false), 2000)
    return () => clearTimeout(timer)
  }, [playing])

  useEffect(() => {
    if (!soundToastKey) return
    const timer = setTimeout(() => setSoundToastKey(0), 2400)
    return () => clearTimeout(timer)
  }, [soundToastKey])

  function handlePlaySound() {
    if (playing) return
    setPlaying(true)
    setSoundToastKey(Date.now())
  }

  function handleNext() {
    if (isLast) {
      onFinish()
      return
    }
    setPlaying(false)
    setSelected(null)
    setQIndex((index) => index + 1)
  }

  return (
    <div className="relative flex h-full flex-col">
      <ScreenHeader
        title="答题挑战"
        subtitle={`${qIndex + 1} / ${ALL_QUESTIONS.length}`}
        onBack={onBack}
        progress={qIndex + 1}
        total={ALL_QUESTIONS.length}
      />

      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto overflow-x-hidden px-5 pb-8 pt-7"
      >
        <span className="inline-flex items-center rounded-full bg-leaf-100 px-3 py-1 text-[12px] font-medium text-leaf-700">
          {QUESTION_TYPE_LABELS[question.type] ?? '识别练习'}
        </span>

        <h2 className="mt-4 text-[21px] font-semibold leading-[1.55] text-ink">
          {question.question}
        </h2>

        {question.type === 'sound' && (
          <button
            type="button"
            onClick={handlePlaySound}
            disabled={playing}
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-leaf-300 bg-leaf-50 px-4 py-2.5 text-[14px] font-medium text-leaf-700 transition-colors active:bg-leaf-100 disabled:opacity-80"
          >
            <span aria-hidden="true" className="text-[15px] leading-none">
              🔊
            </span>
            {playing ? '播放中...' : '播放鸟鸣声'}
          </button>
        )}

        <div className="mt-6 flex flex-col gap-2.5">
          {question.options.map((option, index) => {
            const isPicked = selected === index
            const isAnswer = index === question.answerIndex
            let stateClass =
              'border-leaf-200 bg-white text-ink active:border-leaf-300 active:bg-leaf-50'
            if (answered && isAnswer) {
              stateClass = 'border-leaf-500 bg-leaf-100 text-leaf-700'
            } else if (answered && isPicked && !isAnswer) {
              stateClass = 'border-[#e5b8aa] bg-[#fdf3f0] text-[#9d5642]'
            } else if (answered) {
              stateClass = 'border-leaf-100 bg-white text-ink-soft'
            }

            return (
              <button
                key={`${question.id}-${option}`}
                type="button"
                onClick={() => {
                  if (answered) return
                  setSelected(index)
                  if (index === question.answerIndex) onCorrect(question.birdId)
                }}
                disabled={answered}
                className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3.5 text-left text-[16px] transition-colors ${stateClass}`}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-current text-[13px] font-medium opacity-70">
                  {String.fromCharCode(65 + index)}
                </span>
                <span className="flex-1 leading-[1.5]">{option}</span>
              </button>
            )
          })}
        </div>

        <div className="mt-6">
          {!answered ? (
            <div className="rounded-2xl border border-dashed border-leaf-200 bg-leaf-50/60 px-4 py-5 text-center text-[14px] text-ink-soft">
              选择一个答案，这里会显示对错与解析
            </div>
          ) : (
            <div className="rounded-2xl border border-leaf-200 bg-leaf-50 px-4 py-4">
              <p className="flex items-center gap-2 text-[15px] font-semibold text-leaf-700">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-leaf-500 text-[12px] text-white">
                  {isCorrect ? '✓' : '!'}
                </span>
                {isCorrect ? '答对啦' : '再想想'}
              </p>
              <p className="mt-2 text-[14px] leading-[1.7] text-ink-soft">
                {question.explanation}
              </p>
            </div>
          )}
        </div>
      </div>

      {answered && (
        <div className="shrink-0 border-t border-leaf-100 bg-white px-5 pb-4 pt-3">
          <button
            type="button"
            onClick={handleNext}
            className="w-full rounded-2xl bg-leaf-500 px-6 py-3.5 text-[16px] font-medium text-white shadow-[0_8px_20px_-10px_rgba(79,138,97,0.9)] transition-colors active:bg-leaf-600"
          >
            {isLast ? '完成挑战' : '下一题'}
          </button>
        </div>
      )}

      {soundToastKey > 0 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-24 z-40 flex justify-center px-4">
          <div className="animate-fade-in max-w-[340px] rounded-2xl bg-black/75 px-4 py-3 text-[13px] leading-[1.6] text-white">
            🔊 [模拟声音]：短促连续的叽叽喳喳声（未来此处接入真实音频）
          </div>
        </div>
      )}
    </div>
  )
}

function DexPage({ onBack, unlocked }) {
  const unlockedCount = unlocked.size
  const [activeBird, setActiveBird] = useState(null)
  const [toastKey, setToastKey] = useState(0)

  useEffect(() => {
    if (!toastKey) return
    const timer = setTimeout(() => setToastKey(0), 1800)
    return () => clearTimeout(timer)
  }, [toastKey])

  return (
    <div className="relative flex h-full flex-col">
      <ScreenHeader
        title="我的图鉴"
        subtitle={`已点亮 ${unlockedCount} / ${TOTAL_BIRDS}`}
        onBack={onBack}
        progress={unlockedCount}
        total={TOTAL_BIRDS}
      />

      <div className="flex-1 overflow-y-auto overflow-x-hidden px-5 pb-8 pt-5">
        <p className="text-[13px] leading-[1.6] text-ink-soft">
          答对题目即可点亮卡片，点击已点亮的鸟可以查看详情。
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3">
          {birdsData.map((bird) => {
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
                className={`overflow-hidden rounded-2xl border p-3 text-left transition-colors ${
                  lit
                    ? 'border-leaf-200 bg-white active:border-leaf-300 active:bg-leaf-50'
                    : 'border-dashed border-leaf-200 bg-leaf-50/50'
                }`}
              >
                <div
                  className={`relative flex aspect-square items-center justify-center overflow-hidden rounded-xl ${
                    lit ? 'bg-leaf-100 text-leaf-500' : 'bg-leaf-100/80 text-leaf-300'
                  }`}
                >
                  <BirdIcon className="absolute h-8 w-8" />
                  {lit && (
                    <img
                      src={assetUrl(bird.cartoonImg)}
                      alt={bird.name}
                      className="relative h-full w-full object-cover"
                      onError={(event) => {
                        event.currentTarget.style.visibility = 'hidden'
                      }}
                    />
                  )}
                </div>
                <p
                  className={`mt-2.5 text-[15px] font-medium ${
                    lit ? 'text-ink' : 'text-ink-soft'
                  }`}
                >
                  {lit ? bird.name : '？？？'}
                </p>
                <p
                  className={`text-[12px] ${
                    lit ? 'text-leaf-600' : 'text-ink-soft/70'
                  }`}
                >
                  {lit ? '点击查看详情' : '未点亮'}
                </p>
              </button>
            )
          })}
        </div>
      </div>

      {toastKey > 0 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-6 z-40 flex justify-center px-6">
          <div className="animate-fade-in rounded-full bg-black/70 px-4 py-2 text-[13px] text-white">
            请先答对题目解锁
          </div>
        </div>
      )}

      {activeBird && (
        <BirdModal bird={activeBird} onClose={() => setActiveBird(null)} />
      )}
    </div>
  )
}

function BirdModal({ bird, onClose }) {
  const [mode, setMode] = useState('cartoon')
  const [failed, setFailed] = useState({ cartoon: false, real: false })

  const label = mode === 'cartoon' ? '手绘图' : '实拍图'
  const src = assetUrl(mode === 'cartoon' ? bird.cartoonImg : bird.realImg)
  const showImage = Boolean(src) && !failed[mode]

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center p-5">
      <button
        type="button"
        aria-label="关闭弹窗"
        onClick={onClose}
        className="absolute inset-0 bg-black/45"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${bird.name}详情`}
        className="animate-fade-in relative w-full max-w-[340px] overflow-hidden rounded-3xl bg-white shadow-[0_24px_60px_-16px_rgba(0,0,0,0.5)]"
      >
        <div className="relative aspect-square w-full overflow-hidden bg-leaf-100">
          {showImage ? (
            <img
              key={src}
              src={src}
              alt={`${bird.name} — ${label}`}
              className="h-full w-full animate-fade-in object-cover"
              onError={() =>
                setFailed((prev) => ({ ...prev, [mode]: true }))
              }
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-8 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-leaf-200/70 text-leaf-500">
                <BirdIcon className="h-8 w-8" />
              </span>
              <p className="text-[13px] leading-[1.6] text-ink-soft">
                {label}暂未上传，稍后就会补上
              </p>
            </div>
          )}

          <span className="absolute left-3 top-3 rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-medium text-white">
            当前：{label}
          </span>

          <button
            type="button"
            onClick={() =>
              setMode((prev) => (prev === 'cartoon' ? 'real' : 'cartoon'))
            }
            className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-2 text-[12px] font-medium text-leaf-700 shadow-md transition-colors active:bg-white"
          >
            <SwitchIcon className="h-3.5 w-3.5" />
            切换图片
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="关闭"
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white transition-colors active:bg-black/60"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="px-5 pb-5 pt-4">
          <h3 className="text-[20px] font-semibold text-ink">{bird.name}</h3>
          <p className="mt-1.5 text-[14px] leading-[1.7] text-ink-soft">
            {bird.features}
          </p>
        </div>
      </div>
    </div>
  )
}

function ResultPage({ unlockedCount, onOpenDex, onRestart, onHome }) {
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

        <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-leaf-100 text-[36px] leading-none">
          🐦
        </div>
        <h1 className="relative mt-6 text-[28px] font-semibold tracking-[0.02em] text-ink">
          挑战完成！🎉
        </h1>
        <p className="relative mt-2 text-[14px] leading-[1.6] text-ink-soft">
          你认识了更多身边的鸟儿
        </p>

        <div className="relative mt-7 w-full rounded-3xl border border-leaf-100 bg-leaf-50/70 px-6 py-6">
          <p className="text-[14px] text-ink-soft">本次共点亮了</p>
          <p className="mt-1.5 flex items-baseline justify-center gap-1.5">
            <span className="text-[44px] font-semibold leading-none text-leaf-600">
              {unlockedCount}
            </span>
            <span className="text-[15px] text-ink-soft">只杭州鸟类</span>
          </p>
          <p className="mt-3 text-[13px] text-ink-soft/80">
            共 {TOTAL_BIRDS} 种 · 继续挑战可以点亮更多
          </p>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-3">
        <button
          type="button"
          onClick={onOpenDex}
          className="w-full rounded-2xl bg-leaf-500 px-6 py-4 text-[17px] font-medium text-white shadow-[0_8px_20px_-8px_rgba(79,138,97,0.9)] transition-colors active:bg-leaf-600"
        >
          查看我的图鉴
        </button>
        <button
          type="button"
          onClick={onRestart}
          className="w-full rounded-2xl border border-leaf-200 bg-white px-6 py-4 text-[17px] font-medium text-leaf-700 transition-colors active:bg-leaf-50"
        >
          继续挑战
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
  const [unlocked, setUnlocked] = useState(() => new Set())

  function handleCorrect(birdId) {
    setUnlocked((prev) => {
      if (prev.has(birdId)) return prev
      const next = new Set(prev)
      next.add(birdId)
      return next
    })
  }

  return (
    <PhoneFrame>
      {page === 'home' && (
        <HomePage
          onStart={() => setPage('quiz')}
          onOpenDex={() => setPage('dex')}
        />
      )}
      {page === 'quiz' && (
        <QuizPage
          onBack={() => setPage('home')}
          onFinish={() => setPage('result')}
          onCorrect={handleCorrect}
        />
      )}
      {page === 'result' && (
        <ResultPage
          unlockedCount={unlocked.size}
          onOpenDex={() => setPage('dex')}
          onRestart={() => setPage('quiz')}
          onHome={() => setPage('home')}
        />
      )}
      {page === 'dex' && (
        <DexPage onBack={() => setPage('home')} unlocked={unlocked} />
      )}
    </PhoneFrame>
  )
}
