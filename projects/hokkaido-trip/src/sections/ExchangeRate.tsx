import { useState } from 'react'

// 汇率参考：2026-11-22 查询，100 JPY ≈ 4.21 CNY
const RATE = 0.0421 // 1 JPY = 0.0421 CNY
const RATE_DATE = '2026-11-22'
const QUICK_AMOUNTS = [100, 500, 1000, 3000, 5000, 10000]

export default function ExchangeRate() {
  const [input, setInput] = useState('')
  const jpy = Number(input.replace(/[^\d.]/g, '')) || 0
  const cny = jpy * RATE

  return (
    <section className="mx-auto max-w-md px-4">
      <h2 className="text-lg font-bold text-slate-800">💱 日元速算</h2>
      <p className="mt-1 text-xs text-slate-400">
        100 日元 ≈ 4.21 元人民币（{RATE_DATE} 查询）· 实际以支付时银行/平台牌价为准
      </p>

      <div className="mt-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
        <label className="text-xs text-slate-400" htmlFor="jpy-input">
          日元金额
        </label>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-lg font-bold text-slate-400">¥</span>
          <input
            id="jpy-input"
            inputMode="decimal"
            placeholder="输入日元金额"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full min-w-0 border-b-2 border-slate-200 bg-transparent pb-1 text-2xl font-bold text-slate-800 placeholder:text-lg placeholder:font-normal placeholder:text-slate-300 focus:border-sky-400 focus:outline-none"
          />
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {QUICK_AMOUNTS.map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => setInput(String(amt))}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                jpy === amt ? 'bg-[#1e3a5f] text-white' : 'bg-slate-100 text-slate-600 active:bg-slate-200'
              }`}
            >
              {amt.toLocaleString()}
            </button>
          ))}
        </div>

        <div className="mt-4 rounded-xl bg-sky-50 px-4 py-3">
          {jpy > 0 ? (
            <p className="text-center">
              <span className="text-[13px] text-slate-500">{jpy.toLocaleString()} 日元 ≈ </span>
              <span className="text-2xl font-bold text-sky-700">¥ {cny.toFixed(2)}</span>
            </p>
          ) : (
            <p className="text-center text-[13px] text-slate-400">输入金额或点上方常用面额</p>
          )}
        </div>

        <p className="mt-3 text-center text-[11px] text-slate-400">
          心算口诀：日元 ÷ 24 ≈ 人民币（例：2,400 日元 ≈ ¥100）
        </p>
      </div>
    </section>
  )
}
