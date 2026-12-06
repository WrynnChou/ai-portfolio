import SubHeader from '@/components/SubHeader'
import { vlogMethods, photoMethods, dayShots, gearTips, dayScripts, shootingNotes, transitionCards } from '@/data/vlog'

export default function Vlog() {
  return (
    <main className="min-h-screen bg-slate-50">
      <SubHeader title="拍摄灵感" />
      <div className="mx-auto max-w-md px-4 pb-16 pt-6">
        {/* Vlog 拍摄方式 */}
        <h2 className="text-base font-bold text-slate-800">🎬 Vlog 拍法（三选一，可混搭）</h2>
        <div className="mt-2.5 space-y-3">
          {vlogMethods.map((m) => (
            <div key={m.title} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="text-[15px] font-bold text-slate-800">
                  {m.emoji} {m.title}
                </h3>
                <span className="rounded-full bg-[#1e3a5f] px-2 py-0.5 text-[10px] font-medium text-white">
                  {m.level}
                </span>
              </div>
              <p className="mt-2 text-[13px] leading-relaxed text-slate-600">{m.desc}</p>
              <ul className="mt-2 space-y-1">
                {m.tips.map((t) => (
                  <li key={t} className="flex items-baseline gap-1.5 text-[12px] leading-relaxed text-slate-500">
                    <span className="shrink-0 text-sky-400">•</span>
                    {t}
                  </li>
                ))}
              </ul>
              {m.links && (
                <div className="mt-3 space-y-1.5">
                  {m.links.map((l) => (
                    <a
                      key={l.url}
                      href={l.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex w-full items-center justify-between gap-2 rounded-xl bg-rose-50 px-3 py-2 text-[12px] font-medium text-rose-600 active:bg-rose-100"
                    >
                      ▶️ {l.label}
                      <span className="text-[10px] opacity-60">↗</span>
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* 转场 12 式图解 */}
        <h2 className="mt-8 text-base font-bold text-slate-800">✨ 转场 12 式图解</h2>
        <p className="mt-1 text-[11px] text-slate-400">示意为 AI 生成的教学参考图，看懂动作要领即可</p>
        <div className="mt-2.5 space-y-3">
          {transitionCards.map((t) => (
            <div key={t.title} className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
              <img
                src={t.image}
                alt={`${t.title} 转场示意图`}
                width={800}
                height={450}
                loading="lazy"
                decoding="async"
                className="aspect-video w-full object-cover"
              />
              <div className="p-4">
                <h3 className="text-[14px] font-bold text-slate-800">
                  {t.emoji} {t.title}
                </h3>
                <p className="mt-1 text-[13px] leading-relaxed text-slate-600">{t.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* 合照方式 */}
        <h2 className="mt-8 text-base font-bold text-slate-800">📸 两人合照 6 招</h2>
        <p className="mt-1 text-[11px] text-slate-400">示意为 AI 生成的姿势参考，非实景照片</p>
        <div className="mt-2.5 space-y-3">
          {photoMethods.map((m) => (
            <div key={m.title} className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
              {m.image && (
                <img
                  src={m.image}
                  alt={`${m.title} 姿势示意图`}
                  width={800}
                  height={450}
                  loading="lazy"
                  decoding="async"
                  className="aspect-video w-full object-cover"
                />
              )}
              <div className="p-4">
                <h3 className="text-[14px] font-bold text-slate-800">
                  {m.emoji} {m.title}
                </h3>
                <p className="mt-1 text-[13px] leading-relaxed text-slate-600">{m.desc}</p>
                <p className="mt-1.5 text-[11px] text-sky-600">📍 最佳场景：{m.best}</p>
              </div>
            </div>
          ))}
        </div>

        {/* 每日必拍清单 */}
        <h2 className="mt-8 text-base font-bold text-slate-800">🎞️ 每日必拍镜头</h2>
        <p className="mt-1 text-[11px] text-slate-400">照着拍，每天都有好素材</p>
        <div className="mt-2.5 space-y-3">
          {dayShots.map((d) => (
            <div key={d.day} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
              <h3 className="text-[13px] font-bold text-[#1e3a5f]">{d.day}</h3>
              <ul className="mt-2 space-y-1.5">
                {d.shots.map((s) => (
                  <li key={s} className="flex items-baseline gap-1.5 text-[13px] leading-relaxed text-slate-600">
                    <span className="shrink-0 text-sky-400">▸</span>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* 分日拍摄脚本 */}
        <h2 className="mt-8 text-base font-bold text-slate-800">🎬 分日拍摄脚本</h2>
        <p className="mt-1 text-[11px] text-slate-400">五幕叙事版落地：每天拍什么、用哪个转场，照着执行就行</p>
        <div className="mt-2.5 space-y-3">
          {dayScripts.map((d) => (
            <div key={d.day} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
              <h3 className="text-[14px] font-bold text-[#1e3a5f]">{d.day}</h3>
              <p className="mt-0.5 text-[11px] font-medium text-violet-600">{d.act}</p>
              <ul className="mt-2 space-y-1.5">
                {d.plan.map((p) => (
                  <li key={p} className="flex items-baseline gap-1.5 text-[13px] leading-relaxed text-slate-600">
                    <span className="shrink-0 text-sky-400">▸</span>
                    {p}
                  </li>
                ))}
              </ul>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {d.transitions.map((t) => (
                  <span key={t} className="rounded-full bg-violet-50 px-2.5 py-1 text-[11px] font-medium text-violet-700">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* 分工与素材管理 */}
        <div className="mt-4 rounded-xl bg-violet-50 px-4 py-3">
          <p className="text-[12px] font-semibold text-violet-800">🤝 分工与素材管理</p>
          <ul className="mt-1.5 space-y-1">
            {shootingNotes.map((n) => (
              <li key={n} className="text-[12px] leading-relaxed text-violet-700">· {n}</li>
            ))}
          </ul>
        </div>

        {/* 设备贴士 */}
        <h2 className="mt-8 text-base font-bold text-slate-800">⚙️ 雪地拍摄贴士</h2>
        <ul className="mt-2.5 space-y-2">
          {gearTips.map((tip, i) => (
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
    </main>
  )
}
