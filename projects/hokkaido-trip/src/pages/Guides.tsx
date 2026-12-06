import { Link } from 'react-router'
import SubHeader from '@/components/SubHeader'
import { guideCards } from '@/data/guides'

export default function Guides() {
  return (
    <main className="min-h-screen bg-slate-50">
      <SubHeader title="攻略卡片" />
      <section className="mx-auto max-w-md px-4 pb-16 pt-6">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-bold text-slate-800">🎆 攻略卡片</h2>
          <p className="text-xs text-slate-400">陆续更新中</p>
        </div>

        <div className="mt-4 space-y-4">
          {guideCards.map((card) => (
            <article
              key={card.id}
              className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl">{card.emoji}</span>
                  <div>
                    <h3 className="text-[15px] font-bold leading-snug text-slate-800">
                      {card.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">{card.subtitle}</p>
                  </div>
                </div>
                <span className="shrink-0 text-[11px] text-slate-400">
                  更新 {card.updatedAt}
                </span>
              </div>

              {card.image && (
                <img
                  src={card.image}
                  alt={card.title}
                  width={800}
                  height={450}
                  loading="lazy"
                  decoding="async"
                  className="mt-3 aspect-video w-full rounded-xl object-cover"
                />
              )}

              <p className="mt-3 text-[13px] leading-relaxed text-slate-600">{card.intro}</p>

              <dl className="mt-3 divide-y divide-slate-100 border-y border-slate-100">
                {card.rows.map((r) => (
                  <div key={r.label} className="flex gap-3 py-1.5 text-xs leading-relaxed">
                    <dt className="w-16 shrink-0 text-slate-400">{r.label}</dt>
                    <dd className="min-w-0 flex-1 text-slate-600">{r.value}</dd>
                  </div>
                ))}
              </dl>

              <ul className="mt-3 space-y-1.5">
                {card.notes.map((n) => (
                  <li
                    key={n}
                    className="flex items-baseline gap-1.5 text-[13px] leading-relaxed text-slate-600"
                  >
                    <span className="shrink-0 text-sky-400">•</span>
                    {n}
                  </li>
                ))}
              </ul>

              {card.link && (
                <a
                  href={card.link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 flex w-full items-center justify-center gap-1 rounded-xl bg-sky-50 py-2.5 text-[13px] font-semibold text-sky-700 transition-colors active:bg-sky-100"
                >
                  {card.link.label}
                  <span aria-hidden="true">↗</span>
                </a>
              )}
            </article>
          ))}
        </div>

        <div className="mt-8 text-center">
          <Link
            to="/"
            className="text-xs text-slate-400 underline decoration-slate-300 underline-offset-4 transition-colors hover:text-slate-500"
          >
            ‹ 返回首页
          </Link>
        </div>
      </section>
    </main>
  )
}
