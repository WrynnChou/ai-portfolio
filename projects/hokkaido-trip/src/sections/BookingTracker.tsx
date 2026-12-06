import { useEffect, useState } from 'react'
import { bookingItems } from '@/data/itinerary'

const STORAGE_KEY = 'hokkaido-trip-booking-v1'

// 0 未开始 → 1 进行中 → 2 已预订 → 3 已确认
const statusMeta = [
  { label: '未开始', style: 'bg-slate-200 text-slate-600' },
  { label: '进行中', style: 'bg-amber-100 text-amber-700' },
  { label: '已预订', style: 'bg-sky-100 text-sky-700' },
  { label: '已确认', style: 'bg-emerald-100 text-emerald-700' },
] as const

interface BookingEntry {
  status: number
  note: string
}

type BookingState = Record<string, BookingEntry>

function loadState(): BookingState {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {}
    const state: BookingState = {}
    for (const item of bookingItems) {
      const entry = raw[item.id]
      if (entry && typeof entry === 'object') {
        const status = Number(entry.status)
        state[item.id] = {
          status: status >= 0 && status <= 3 ? status : 0,
          note: typeof entry.note === 'string' ? entry.note : '',
        }
      }
    }
    return state
  } catch {
    return {}
  }
}

export default function BookingTracker() {
  const [state, setState] = useState<BookingState>(loadState)
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const getEntry = (id: string): BookingEntry => state[id] ?? { status: 0, note: '' }

  const booked = bookingItems.filter((item) => getEntry(item.id).status >= 2).length
  const allConfirmed = bookingItems.every((item) => getEntry(item.id).status === 3)
  const collapsed = allConfirmed && !expanded

  const cycleStatus = (id: string) => {
    setState((s) => {
      const entry = s[id] ?? { status: 0, note: '' }
      return { ...s, [id]: { ...entry, status: (entry.status + 1) % 4 } }
    })
  }

  const saveNote = (id: string, note: string) => {
    setState((s) => {
      const entry = s[id] ?? { status: 0, note: '' }
      if (entry.note === note) return s
      return { ...s, [id]: { ...entry, note } }
    })
  }

  return (
    <section className="mt-8">
      <div className="flex items-end justify-between">
        <div className="flex flex-col">
          <h2 className="text-lg font-bold text-slate-800">📋 预订进度</h2>
          <span className="mt-0.5 text-xs text-slate-500">各自手机独立记录 · 谁订谁勾</span>
        </div>
        <span className="text-xs text-slate-500">已订 {booked}/6</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-gradient-to-r from-sky-400 to-[#1e3a5f] transition-all"
          style={{ width: `${(booked / 6) * 100}%` }}
        />
      </div>

      {collapsed ? (
        <button
          onClick={() => setExpanded(true)}
          className="mt-4 flex w-full items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 text-left shadow-sm transition-all hover:border-slate-200 hover:shadow active:scale-[0.98] active:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <span className="shrink-0 text-2xl">✅</span>
          <span className="flex flex-col">
            <span className="text-[15px] font-bold text-slate-800">预订全部完成</span>
            <span className="mt-0.5 text-xs text-slate-500">6/6 · 点开可再核对</span>
          </span>
          <span className="ml-auto text-lg text-slate-300">⌄</span>
        </button>
      ) : (
        <div className="mt-4 space-y-3">
          {bookingItems.map((item) => {
            const entry = getEntry(item.id)
            const meta = statusMeta[entry.status]
            return (
              <div key={item.id} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="flex-1 text-[15px] font-bold leading-snug text-slate-800">{item.name}</h3>
                  <button
                    onClick={() => cycleStatus(item.id)}
                    aria-label={`切换预订状态，当前：${meta.label}`}
                    className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center -m-2.5 transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                  >
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${meta.style}`}>
                      {meta.label}
                      <span className="ml-0.5 text-[9px] opacity-60">▾</span>
                    </span>
                  </button>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {item.subtitle} · <span className="text-[11px] text-slate-400">⏳ {item.deadline}</span>
                </p>
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="text-xs opacity-50">✏️</span>
                  <input
                    key={`${item.id}-${entry.note}`}
                    defaultValue={entry.note}
                    maxLength={30}
                    placeholder="写点方便记的，别填证件号/订单号"
                    onBlur={(e) => saveNote(item.id, e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        saveNote(item.id, e.currentTarget.value)
                        e.currentTarget.blur()
                      }
                    }}
                    className="w-full min-w-0 border-b border-dashed border-slate-200 bg-transparent pb-0.5 text-xs text-slate-600 placeholder:text-slate-300 focus:border-sky-400 focus:outline-none"
                  />
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div className="mt-4 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs leading-relaxed text-amber-700">
        <p>📱 记录仅保存在本手机，两人数据不同步，碰头时口头同步即可</p>
        <p>🔒 页面为公开链接，请勿填写证件号与订单号</p>
      </div>
    </section>
  )
}
