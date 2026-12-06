import { useEffect, useState } from 'react'
import { tripMeta } from '@/data/itinerary'

function useCountdown(targetISO: string) {
  const calc = () => {
    const diff = new Date(targetISO).getTime() - Date.now()
    if (diff <= 0) return null
    return {
      d: Math.floor(diff / 86400000),
      h: Math.floor((diff % 86400000) / 3600000),
      m: Math.floor((diff % 3600000) / 60000),
      s: Math.floor((diff % 60000) / 1000),
    }
  }
  const [left, setLeft] = useState(calc)
  useEffect(() => {
    const t = setInterval(() => setLeft(calc()), 1000)
    return () => clearInterval(t)
  }, [])
  return left
}

export default function Hero() {
  const left = useCountdown(tripMeta.departureISO)
  return (
    <header className="relative overflow-hidden bg-gradient-to-b from-[#16324f] via-[#1e3a5f] to-[#3a5a80] text-white">
      {/* 飘雪装饰 */}
      <div aria-hidden className="pointer-events-none absolute inset-0 select-none">
        {['❄', '❅', '❆', '❄', '❅', '❆', '❄', '❅'].map((f, i) => (
          <span
            key={i}
            className="snowflake absolute text-white/40"
            style={{
              left: `${(i * 13 + 5) % 100}%`,
              fontSize: `${12 + (i % 3) * 6}px`,
              animationDelay: `${i * 1.3}s`,
              animationDuration: `${7 + (i % 4) * 2}s`,
            }}
          >
            {f}
          </span>
        ))}
      </div>

      <div className="relative mx-auto max-w-md px-6 pb-10 pt-14 text-center">
        <p className="text-xs tracking-[0.3em] text-sky-200/80">HOKKAIDO · NEW YEAR TRIP</p>
        <h1 className="mt-3 text-4xl font-bold tracking-wide">{tripMeta.title}</h1>
        <p className="mt-3 text-sm text-sky-100/90">
          {tripMeta.dates} · {tripMeta.days} 天 {tripMeta.nights} 晚 · {tripMeta.people}
        </p>

        <div className="mt-8 rounded-2xl bg-white/10 px-4 py-5 backdrop-blur-sm">
          {left ? (
            <>
              <p className="text-xs text-sky-200/80">距离出发还有</p>
              <p className="mt-1 font-mono text-3xl font-bold tabular-nums">
                {left.d}
                <span className="mx-1 text-sm font-normal">天</span>
                {String(left.h).padStart(2, '0')}
                <span className="mx-1 text-sm font-normal">时</span>
                {String(left.m).padStart(2, '0')}
                <span className="mx-1 text-sm font-normal">分</span>
                {String(left.s).padStart(2, '0')}
                <span className="mx-1 text-sm font-normal">秒</span>
              </p>
            </>
          ) : (
            <p className="text-lg font-bold">旅途愉快！❄️</p>
          )}
        </div>

        <div className="mt-6 flex items-center justify-center gap-4 text-xs text-sky-100/80">
          <span>🌡️ 札幌 1 月：-7 ~ 0°C</span>
          <span>🌨️ 几乎天天下雪</span>
        </div>
      </div>

      {/* 底部雪浪 */}
      <svg viewBox="0 0 375 40" className="relative block w-full text-slate-50" preserveAspectRatio="none">
        <path d="M0 25 Q 60 5 120 20 T 240 18 T 375 22 L375 40 L0 40 Z" fill="currentColor" />
      </svg>
    </header>
  )
}
