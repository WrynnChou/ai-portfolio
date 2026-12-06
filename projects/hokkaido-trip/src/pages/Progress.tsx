import SubHeader from '@/components/SubHeader'
import { progressSections, progressUpdatedAt, type ProgressStatus } from '@/data/progress'

const statusMeta: Record<ProgressStatus, { icon: string; label: string; style: string }> = {
  done: { icon: '✅', label: '已完成', style: 'bg-emerald-100 text-emerald-700' },
  doing: { icon: '🔄', label: '进行中', style: 'bg-amber-100 text-amber-700' },
  todo: { icon: '⬜', label: '待办', style: 'bg-slate-100 text-slate-500' },
}

export default function Progress() {
  const allItems = progressSections.flatMap((s) => s.items)
  const doneCount = allItems.filter((i) => i.status === 'done').length
  const pct = Math.round((doneCount / allItems.length) * 100)

  return (
    <main className="min-h-screen bg-slate-50">
      <SubHeader title="任务进度" />
      <div className="mx-auto max-w-md px-4 pb-16 pt-6">
        {/* 总进度 */}
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs text-slate-500">整体筹备进度</p>
              <p className="mt-1 text-3xl font-bold text-slate-800">
                {pct}
                <span className="text-base font-semibold text-slate-400">%</span>
              </p>
            </div>
            <p className="text-xs text-slate-500">
              已完成 {doneCount}/{allItems.length} 项
            </p>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-400 to-[#1e3a5f] transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-slate-400">
            👫 这份进度存在云端，两人打开同一个链接看到的内容始终一致 · 更新于 {progressUpdatedAt}
          </p>
        </section>

        {/* 分组 */}
        {progressSections.map((section) => {
          const done = section.items.filter((i) => i.status === 'done').length
          return (
            <section key={section.title} className="mt-6">
              <div className="flex items-end justify-between px-1">
                <div>
                  <h2 className="text-base font-bold text-slate-800">
                    {section.emoji} {section.title}
                  </h2>
                  <p className="mt-0.5 text-[11px] text-slate-400">{section.subtitle}</p>
                </div>
                <span className="text-xs text-slate-400">
                  {done}/{section.items.length}
                </span>
              </div>
              <div className="mt-2.5 space-y-2">
                {section.items.map((item) => {
                  const meta = statusMeta[item.status]
                  return (
                    <div
                      key={item.name}
                      className={`flex items-center gap-3 rounded-2xl border bg-white p-3.5 shadow-sm ${
                        item.status === 'done' ? 'border-emerald-100' : 'border-slate-100'
                      }`}
                    >
                      <span className="shrink-0 text-lg">{meta.icon}</span>
                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-[14px] font-semibold leading-snug ${
                            item.status === 'done' ? 'text-slate-400 line-through' : 'text-slate-800'
                          }`}
                        >
                          {item.name}
                        </p>
                        {item.detail && (
                          <p className="mt-0.5 text-[11px] leading-relaxed text-slate-400">{item.detail}</p>
                        )}
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${meta.style}`}
                      >
                        {meta.label}
                      </span>
                    </div>
                  )
                })}
              </div>
            </section>
          )
        })}

        <div className="mt-6 rounded-lg bg-sky-50 px-3 py-2.5 text-xs leading-relaxed text-sky-700">
          <p>💬 怎么更新：任何一项办完，跟 Kimi 说一声（如「机票订好了」），我更新发布后两人手机同步可见</p>
          <p className="mt-1">⚡ 想要两人都能自己在手机上打勾、实时同步？跟我说，我可以给网站接一个云端同步后端</p>
        </div>
      </div>
    </main>
  )
}
