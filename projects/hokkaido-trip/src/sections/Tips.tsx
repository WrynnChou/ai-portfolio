import { tipGroups } from '@/data/itinerary'

export default function Tips() {
  return (
    <section className="mx-auto max-w-md px-4 pb-16">
      <h2 className="text-lg font-bold text-slate-800">⚠️ 关键提醒</h2>
      <p className="mt-1 text-xs text-slate-400">按主题分组，出发前过一遍</p>
      <div className="mt-3 space-y-5">
        {tipGroups.map((group) => (
          <div key={group.title}>
            <h3 className="px-1 text-[14px] font-bold text-slate-700">
              {group.emoji} {group.title}
            </h3>
            <ul className="mt-2 space-y-2">
              {group.tips.map((tip, i) => (
                <li
                  key={i}
                  className="flex gap-2.5 rounded-xl border border-slate-100 bg-white px-4 py-3 text-[13px] leading-relaxed text-slate-700 shadow-sm"
                >
                  <span className="shrink-0 font-bold text-sky-600">{i + 1}</span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
