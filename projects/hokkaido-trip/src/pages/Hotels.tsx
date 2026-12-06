import { useState } from 'react'
import SubHeader from '@/components/SubHeader'
import { hotels, hotelStay, tripLink, bookingLink, mapLink } from '@/data/hotels'
import type { Hotel } from '@/data/hotels'

const FAV_KEY = 'hotel-favs'

function loadFavs(): string[] {
  try {
    const raw = localStorage.getItem(FAV_KEY)
    return raw ? (JSON.parse(raw) as string[]) : []
  } catch {
    return []
  }
}

export default function Hotels() {
  const [favs, setFavs] = useState<string[]>(loadFavs)
  const [onlyFav, setOnlyFav] = useState(false)

  const toggleFav = (id: string) => {
    setFavs((prev) => {
      const next = prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
      try {
        localStorage.setItem(FAV_KEY, JSON.stringify(next))
      } catch {
        // 隐私模式下静默失败
      }
      return next
    })
  }

  const list = onlyFav ? hotels.filter((h) => favs.includes(h.id)) : hotels
  const groups = [
    { label: '🚶 步行 5 分钟内（含站内直连）', items: list.filter((h) => h.walkMin <= 5) },
    { label: '🚶 步行 5–15 分钟（多是大通方向）', items: list.filter((h) => h.walkMin > 5) },
  ].filter((g) => g.items.length > 0)

  const renderCard = (h: Hotel) => {
    const fav = favs.includes(h.id)
    return (
      <article key={h.id} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[15px] font-bold text-slate-800">{h.name}</p>
            <p className="mt-0.5 text-[11px] text-slate-400">{h.nameJp}</p>
          </div>
          <button
            type="button"
            onClick={() => toggleFav(h.id)}
            aria-label={fav ? '取消心仪' : '设为心仪'}
            className="shrink-0 rounded-full bg-slate-50 px-2.5 py-1 text-sm active:scale-90"
          >
            {fav ? '❤️' : '🤍'}
          </button>
        </div>

        <p className="mt-2 text-[12px] text-slate-500">
          🚉 JR 札幌站{h.exit} · {h.walkMin === 0 ? '站内直连' : `步行约 ${h.walkMin} 分钟`}
        </p>

        <div className="mt-2 flex flex-wrap gap-1.5">
          {h.tags.map((t) => (
            <span key={t} className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-medium text-sky-700">
              {t}
            </span>
          ))}
        </div>

        <p className="mt-2.5 text-[13px] leading-relaxed text-slate-700">{h.highlight}</p>
        <p className="mt-1 text-[12px] leading-relaxed text-slate-500">🛏️ {h.doubleNote}</p>

        <ul className="mt-2 space-y-0.5">
          {h.features.map((f) => (
            <li key={f} className="text-[12px] leading-relaxed text-slate-500">
              · {f}
            </li>
          ))}
        </ul>
        {h.watch && <p className="mt-1.5 text-[11px] leading-relaxed text-amber-600">⚠️ {h.watch}</p>}

        {/* 价格 */}
        <div className="mt-3 rounded-xl bg-slate-50 px-3 py-2">
          {h.priceJpy ? (
            <p className="text-[13px] text-slate-700">
              <span className="font-bold text-slate-900">¥{h.priceJpy.toLocaleString()}</span>
              <span className="ml-1 text-[12px] text-slate-500">
                ≈ {Math.round(h.priceJpy * hotelStay.jpyToCny).toLocaleString()} 元 / 晚（2 人）
              </span>
            </p>
          ) : (
            <p className="text-[12px] text-slate-500">实时价请点下方按钮查看</p>
          )}
          <p className="mt-0.5 text-[10px] text-slate-400">
            {h.priceSource ? `${h.priceSource} · 仅供参考` : '跨年档以预订页为准'}
          </p>
        </div>

        {/* 跳转按钮 */}
        <div className="mt-3 grid grid-cols-3 gap-2">
          <a
            href={tripLink(h)}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl bg-sky-600 py-2 text-center text-[12px] font-semibold text-white active:bg-sky-700"
          >
            携程实时价
          </a>
          <a
            href={bookingLink(h)}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl bg-indigo-50 py-2 text-center text-[12px] font-semibold text-indigo-700 active:bg-indigo-100"
          >
            Booking
          </a>
          <a
            href={mapLink(h)}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl bg-slate-100 py-2 text-center text-[12px] font-semibold text-slate-600 active:bg-slate-200"
          >
            📍 位置
          </a>
        </div>
      </article>
    )
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <SubHeader title="札幌酒店" />
      <div className="mx-auto max-w-md px-4 pb-16 pt-6">
        {/* 需求卡 */}
        <section className="rounded-2xl border border-sky-100 bg-gradient-to-br from-sky-50 to-white p-4 shadow-sm">
          <p className="text-sm font-bold text-slate-800">🛏️ 我们要订的</p>
          <p className="mt-1 text-[13px] leading-relaxed text-slate-600">
            JR 札幌站步行 15 分钟圈 · 12/31 入住 → 1/3 退房（3 晚）· 2 人 1 间 · 双人床
          </p>
          <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
            页面里的日元价是查询时的参考起价，跨年档波动大——点卡片下方按钮跳携程 / Booking，
            已自动填好日期和人数，打开就是实时价。
          </p>
        </section>

        {/* 预订建议 */}
        <section className="mt-4 rounded-2xl border border-amber-100 bg-amber-50 p-4">
          <p className="text-[13px] font-bold text-amber-800">⏰ 跨年夜是全年最贵最紧张的一档</p>
          <ul className="mt-1.5 space-y-1 text-[12px] leading-relaxed text-amber-700">
            <li>· 看到可免费取消的价格就先锁，之后再慢慢比价换</li>
            <li>· 双人床房（ダブル）比双床房少，筛选时认准「大床/ダブル」</li>
            <li>· 携程显示人民币含税价，Booking 注意看清是否含税</li>
            <li>· 4/1 起札幌有住宿税（每人每晚 300–1000 日元），元旦期间不收</li>
          </ul>
        </section>

        {/* 收藏筛选 */}
        <div className="mt-5 flex items-center justify-between px-1">
          <h2 className="text-base font-bold text-slate-800">🏨 {list.length} 家候选</h2>
          <button
            type="button"
            onClick={() => setOnlyFav((v) => !v)}
            className={`rounded-full px-3 py-1 text-[12px] font-semibold ${
              onlyFav ? 'bg-rose-500 text-white' : 'bg-white text-slate-500 shadow-sm'
            }`}
          >
            {onlyFav ? '❤️ 只看心仪' : `🤍 心仪 ${favs.length}`}
          </button>
        </div>

        {groups.map((g) => (
          <section key={g.label}>
            <p className="mt-4 px-1 text-[12px] font-semibold text-slate-400">{g.label} · {g.items.length} 家</p>
            <div className="mt-2 space-y-3">{g.items.map(renderCard)}</div>
          </section>
        ))}
        {list.length === 0 && (
          <p className="py-10 text-center text-[13px] text-slate-400">还没有心仪的酒店，点卡片右上角的 🤍 收藏</p>
        )}

        <p className="mt-6 text-center text-[11px] leading-relaxed text-slate-400">
          选好酒店发给我，我把问路卡里的「未定」补上，还能配日语朗读 🔊
        </p>
      </div>
    </main>
  )
}
