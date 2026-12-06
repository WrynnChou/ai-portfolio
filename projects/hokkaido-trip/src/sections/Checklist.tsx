import { useEffect, useState } from 'react'
import { checklistGroups } from '@/data/itinerary'

const STORAGE_KEY = 'hokkaido-trip-checklist-v1'

export default function Checklist() {
  const [checked, setChecked] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    } catch {
      return {}
    }
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(checked))
  }, [checked])

  const total = checklistGroups.reduce((n, g) => n + g.items.length, 0)
  const done = Object.values(checked).filter(Boolean).length

  return (
    <section className="mx-auto max-w-md px-4">
      <div className="flex items-end justify-between">
        <h2 className="text-lg font-bold text-slate-800">🧳 行前清单</h2>
        <span className="text-xs text-slate-500">
          已完成 {done}/{total}
        </span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-gradient-to-r from-sky-400 to-[#1e3a5f] transition-all"
          style={{ width: `${total ? (done / total) * 100 : 0}%` }}
        />
      </div>

      <div className="mt-4 space-y-4">
        {checklistGroups.map((g) => (
          <div key={g.group} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
            <h3 className="text-sm font-bold text-slate-700">{g.group}</h3>
            <ul className="mt-2 space-y-1.5">
              {g.items.map((item) => {
                const key = `${g.group}/${item}`
                const on = !!checked[key]
                return (
                  <li key={key}>
                    <button
                      onClick={() => setChecked((c) => ({ ...c, [key]: !on }))}
                      className="flex w-full items-start gap-2.5 rounded-lg px-1 py-1 text-left"
                    >
                      <span
                        className={`mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border text-[10px] ${
                          on ? 'border-sky-500 bg-sky-500 text-white' : 'border-slate-300 bg-white'
                        }`}
                        style={{ width: 18, height: 18 }}
                      >
                        {on ? '✓' : ''}
                      </span>
                      <span className={`text-[13px] leading-snug ${on ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                        {item}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
