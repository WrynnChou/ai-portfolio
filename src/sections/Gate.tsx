import { useState } from 'react'
import { Lock, KeyRound, Sparkles } from 'lucide-react'

// 答案经过 SHA-256 哈希存储，代码中不出现明文
const ANSWER_HASH = 'd6d824abba4afde81129c71dea75b8100e96338da5f416d2f69088f1960cb091'

async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text.trim()))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export default function Gate({ onUnlock }: { onUnlock: () => void }) {
  const [value, setValue] = useState('')
  const [error, setError] = useState(false)
  const [checking, setChecking] = useState(false)

  async function submit() {
    if (!value.trim() || checking) return
    setChecking(true)
    const hash = await sha256(value)
    if (hash === ANSWER_HASH) {
      onUnlock()
    } else {
      setError(true)
      setValue('')
      setChecking(false)
      setTimeout(() => setError(false), 1600)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0b1020] px-6">
      {/* 背景光晕，与主站一致 */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-[-20%] h-[60vh] w-[80vw] -translate-x-1/2 rounded-full bg-indigo-600/20 blur-[120px]" />
        <div className="absolute bottom-[-30%] left-[10%] h-[50vh] w-[40vw] rounded-full bg-cyan-500/10 blur-[120px]" />
      </div>

      <div className="relative z-10 w-full max-w-sm">
        <div
          className={`rounded-2xl border border-white/10 bg-white/[0.04] p-8 text-center backdrop-blur transition-transform ${
            error ? 'animate-[shake_0.4s_ease-in-out]' : ''
          }`}
        >
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-indigo-400/30 bg-indigo-500/10">
            <Lock className="h-6 w-6 text-indigo-300" />
          </div>

          <div className="mb-2 inline-flex items-center gap-1.5 text-xs text-slate-500">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            私人空间 · 答对暗号才能进
          </div>

          <h1 className="text-xl font-bold text-white">What is the magic number?</h1>

          <div className="mt-6 flex items-center gap-2 rounded-lg border border-white/10 bg-black/30 px-4 py-3 focus-within:border-indigo-400/60">
            <KeyRound className="h-4 w-4 shrink-0 text-slate-500" />
            <input
              type="password"
              inputMode="numeric"
              autoFocus
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submit()}
              placeholder="输入你的答案"
              className="w-full bg-transparent text-white outline-none placeholder:text-slate-600"
            />
          </div>

          {error && <p className="mt-3 text-sm text-rose-400">不对哦，再想想 ✨</p>}

          <button
            onClick={submit}
            disabled={checking || !value.trim()}
            className="mt-5 w-full rounded-lg bg-gradient-to-r from-indigo-500 to-cyan-500 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 transition-transform hover:scale-[1.02] active:scale-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            解锁进入
          </button>
        </div>

        <p className="mt-6 text-center text-xs text-slate-600">我的 AI 项目集</p>
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-8px); }
          50% { transform: translateX(8px); }
          75% { transform: translateX(-4px); }
        }
      `}</style>
    </div>
  )
}
