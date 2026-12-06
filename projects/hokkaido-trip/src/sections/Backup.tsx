import { backupPlans } from '@/data/itinerary'

export default function Backup() {
  return (
    <section className="mx-auto max-w-md px-4">
      <h2 className="text-lg font-bold text-slate-800">🔄 备选方案</h2>
      <div className="mt-3 space-y-2">
        {backupPlans.map((b) => (
          <div key={b.scene} className="rounded-xl border border-slate-100 bg-white px-4 py-3 shadow-sm">
            <p className="text-[13px] font-bold text-slate-700">{b.scene}</p>
            <p className="mt-1 text-[13px] leading-relaxed text-slate-600">{b.plan}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
