import { useRef, useState } from 'react'
import SubHeader from '@/components/SubHeader'
import { directionCards, emergencyContacts, sosTips, phrases } from '@/data/sos'

export default function Sos() {
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [playingIdx, setPlayingIdx] = useState<number | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  // 日语朗读：预生成的真人语音 MP3（离线可用、任何手机音色一致），加载失败才回退系统 TTS
  const playPhrase = (idx: number, jp: string) => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current = null
    }
    if (playingIdx === idx) {
      setPlayingIdx(null)
      return
    }
    const audio = new Audio(`./audio/phrase-${String(idx + 1).padStart(2, '0')}.mp3`)
    audioRef.current = audio
    setPlayingIdx(idx)
    const done = () => {
      setPlayingIdx(null)
      audioRef.current = null
    }
    audio.onended = done
    audio.onerror = () => {
      done()
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel()
        const u = new SpeechSynthesisUtterance(jp)
        u.lang = 'ja-JP'
        u.rate = 0.85
        window.speechSynthesis.speak(u)
      }
    }
    audio.play().catch(() => audio.onerror?.(new Event('error')))
  }

  const copy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      try {
        document.execCommand('copy')
      } catch {
        // 老机型兜底失败就静默，长按也能手动复制
      }
      ta.remove()
    }
    setCopiedId(id)
    window.setTimeout(() => setCopiedId((c) => (c === id ? null : c)), 1500)
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <SubHeader title="问路卡 · 应急" />
      <div className="mx-auto max-w-md px-4 pb-16 pt-6">
        {/* 问路卡 */}
        <p className="text-xs leading-relaxed text-slate-500">
          🚕 打车时把卡片递给司机看；点「复制」可以粘到地图 App 里搜索
        </p>
        <div className="mt-3 space-y-3">
          {directionCards.map((card) => (
            <div
              key={card.id}
              className={`rounded-2xl border bg-white p-4 shadow-sm ${
                card.pending ? 'border-dashed border-amber-200' : 'border-slate-100'
              }`}
            >
              <p className="text-xs text-slate-400">
                {card.emoji} {card.title}
              </p>
              <p
                className={`mt-1.5 text-2xl font-bold tracking-wide ${
                  card.pending ? 'text-amber-500' : 'text-slate-800'
                }`}
              >
                {card.jp}
              </p>
              {card.sub && <p className="mt-0.5 text-[11px] text-slate-400">{card.sub}</p>}
              {card.note && <p className="mt-1 text-[11px] leading-relaxed text-amber-600">{card.note}</p>}
              {!card.pending && (
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => copy(card.id, card.sub ? `${card.jp} ${card.sub}` : card.jp)}
                    className="flex-1 rounded-xl bg-slate-100 py-2 text-[13px] font-semibold text-slate-700 active:bg-slate-200"
                  >
                    {copiedId === card.id ? '✅ 已复制' : '复制'}
                  </button>
                  {card.mapQuery && (
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(card.mapQuery)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex flex-1 items-center justify-center rounded-xl bg-sky-50 py-2 text-[13px] font-semibold text-sky-700 active:bg-sky-100"
                    >
                      📍 地图导航
                    </a>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* 紧急电话 */}
        <h2 className="mt-8 px-1 text-base font-bold text-slate-800">📞 紧急电话</h2>
        <p className="mt-1 px-1 text-[11px] text-slate-400">点击卡片直接拨打</p>
        <div className="mt-2.5 space-y-2.5">
          {emergencyContacts.map((c) => (
            <a
              key={c.tel}
              href={`tel:${c.tel}`}
              className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm active:bg-slate-50"
            >
              <span className="text-2xl">{c.emoji}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] font-semibold text-slate-800">{c.label}</span>
                <span className="mt-0.5 block text-[11px] text-slate-400">{c.note}</span>
              </span>
              <span className="shrink-0 font-mono text-[15px] font-bold text-sky-700">{c.number}</span>
            </a>
          ))}
        </div>

        {/* 应急小贴士 */}
        <h2 className="mt-8 px-1 text-base font-bold text-slate-800">📝 应急小贴士</h2>
        <ul className="mt-2.5 space-y-2">
          {sosTips.map((tip, i) => (
            <li
              key={i}
              className="flex gap-2.5 rounded-xl border border-slate-100 bg-white px-4 py-3 text-[13px] leading-relaxed text-slate-700 shadow-sm"
            >
              <span className="shrink-0 font-bold text-sky-600">{i + 1}</span>
              {tip}
            </li>
          ))}
        </ul>

        {/* 日语应急卡 */}
        <h2 className="mt-8 px-1 text-base font-bold text-slate-800">🗣️ 日语应急卡</h2>
        <p className="mt-1 px-1 text-[11px] text-slate-400">照着罗马音念，或直接把日文给对方看</p>
        <div className="mt-2.5 space-y-2">
          {phrases.map((p, i) => (
            <div key={i} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-medium text-sky-700">
                  {p.scene}
                </span>
                <span className="text-[11px] text-slate-400">{p.cn}</span>
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <p className="text-xl font-bold tracking-wide text-slate-800">{p.jp}</p>
                <button
                  type="button"
                  onClick={() => playPhrase(i, p.jp)}
                  aria-label={`朗读：${p.jp}`}
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-base active:scale-95 ${
                    playingIdx === i
                      ? 'bg-sky-600 text-white'
                      : 'bg-sky-50 text-sky-700 active:bg-sky-100'
                  }`}
                >
                  {playingIdx === i ? '⏸' : '🔊'}
                </button>
              </div>
              <p className="mt-1 font-mono text-[12px] text-slate-500">{p.romaji}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
