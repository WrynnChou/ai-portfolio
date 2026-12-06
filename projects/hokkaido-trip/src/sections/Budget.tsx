import { budgetRows, budgetTotal } from '@/data/itinerary'

export default function Budget() {
  return (
    <section className="mx-auto max-w-md px-4">
      <h2 className="text-lg font-bold text-slate-800">💰 预算估算（2 人合计）</h2>
      <div className="mt-3 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <table className="w-full text-left text-[13px]">
          <thead>
            <tr className="bg-slate-50 text-xs text-slate-500">
              <th className="px-3 py-2.5 font-medium">项目</th>
              <th className="px-3 py-2.5 font-medium">节省型</th>
              <th className="px-3 py-2.5 font-medium">舒适型</th>
            </tr>
          </thead>
          <tbody>
            {budgetRows.map((r) => (
              <tr key={r.item} className="border-t border-slate-100">
                <td className="px-3 py-2.5 font-medium text-slate-700">
                  {r.item}
                  <p className="mt-0.5 text-[11px] font-normal text-slate-400">{r.note}</p>
                </td>
                <td className="px-3 py-2.5 text-slate-600">{r.save}</td>
                <td className="px-3 py-2.5 text-slate-600">{r.comfort}</td>
              </tr>
            ))}
            <tr className="border-t border-slate-200 bg-sky-50/60">
              <td className="px-3 py-2.5 font-bold text-slate-800">合计</td>
              <td className="px-3 py-2.5 font-bold text-sky-800">{budgetTotal.save}</td>
              <td className="px-3 py-2.5 font-bold text-sky-800">{budgetTotal.comfort}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-center text-xs text-slate-500">{budgetTotal.perPerson}</p>
    </section>
  )
}
