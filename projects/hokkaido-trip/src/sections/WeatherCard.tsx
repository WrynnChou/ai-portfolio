import { useEffect, useState } from 'react'
import { climateReference } from '@/data/itinerary'

// ── 城市映射（写死）────────────────────────────────────────────
export type CityKey = 'sapporo' | 'otaru' | 'noboribetsu'

const CITIES: Record<CityKey, { name: string; lat: number; lon: number }> = {
  sapporo: { name: '札幌', lat: 43.0618, lon: 141.3545 },
  otaru: { name: '小樽', lat: 43.1907, lon: 141.0010 },
  noboribetsu: { name: '登别', lat: 42.4128, lon: 141.1067 },
}

const CITY_KEYS: CityKey[] = ['sapporo', 'otaru', 'noboribetsu']

const DAY_CITY: Record<number, CityKey> = {
  1: 'sapporo',
  2: 'sapporo',
  3: 'otaru',
  4: 'noboribetsu',
  5: 'noboribetsu',
}

// 城市名旁的补充小字（Day4 上午还在札幌，午后才去登别）
const DAY_CITY_NOTE: Record<number, string> = { 4: '· 上午在札幌' }

// Day1 ~ Day5 对应的行程日期（JST）
const TRIP_DATES = ['2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03', '2027-01-04']

const CACHE_KEY = 'weather_v1'
const CACHE_TTL = 3 * 60 * 60 * 1000 // 3 小时
const FETCH_TIMEOUT = 8000 // 8 秒超时

// ── 数据类型 ────────────────────────────────────────────────────
export interface CityDaily {
  time: string[]
  weather_code: number[]
  temperature_2m_max: number[]
  temperature_2m_min: number[]
  precipitation_probability_max: (number | null)[]
}

export interface CityData {
  daily: CityDaily
  fetchedAt: number
  stale: boolean // 缓存已过期但请求失败，兜底展示
}

export type WeatherState =
  | { status: 'loading' }
  | { status: 'ready'; cities: Partial<Record<CityKey, CityData>> }

type CacheShape = { fetchedAt: number } & Partial<Record<CityKey, CityDaily>>

// ── localStorage 缓存（容错读取，模式参照 BookingTracker.loadState）──
function loadCache(): CacheShape | null {
  try {
    const raw = JSON.parse(localStorage.getItem(CACHE_KEY) ?? 'null')
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
    if (typeof raw.fetchedAt !== 'number') return null
    const out: CacheShape = { fetchedAt: raw.fetchedAt }
    for (const key of CITY_KEYS) {
      const c = raw[key]
      if (
        c &&
        Array.isArray(c.time) &&
        Array.isArray(c.weather_code) &&
        Array.isArray(c.temperature_2m_max) &&
        Array.isArray(c.temperature_2m_min)
      ) {
        out[key] = {
          time: c.time,
          weather_code: c.weather_code,
          temperature_2m_max: c.temperature_2m_max,
          temperature_2m_min: c.temperature_2m_min,
          precipitation_probability_max: Array.isArray(c.precipitation_probability_max)
            ? c.precipitation_probability_max
            : [],
        }
      }
    }
    return out
  } catch {
    return null
  }
}

// ── 请求单个城市 16 天预报，8 秒超时 ────────────────────────────
async function fetchCity(key: CityKey): Promise<CityDaily> {
  const { lat, lon } = CITIES[key]
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT)
  try {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
      `&timezone=Asia/Tokyo&forecast_days=16`
    const res = await fetch(url, { signal: ctrl.signal })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const json = await res.json()
    const d = json?.daily
    if (!d || !Array.isArray(d.time)) throw new Error('bad payload')
    return {
      time: d.time,
      weather_code: d.weather_code,
      temperature_2m_max: d.temperature_2m_max,
      temperature_2m_min: d.temperature_2m_min,
      precipitation_probability_max: Array.isArray(d.precipitation_probability_max)
        ? d.precipitation_probability_max
        : [],
    }
  } finally {
    clearTimeout(timer)
  }
}

// ── 进 /#/days 页时一次性请求 3 个城市（TTL 内直接用缓存）─────────
export function useWeather(): WeatherState {
  const [state, setState] = useState<WeatherState>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    const cached = loadCache()

    const fromCache = (stale: boolean): WeatherState => {
      const cities: Partial<Record<CityKey, CityData>> = {}
      if (cached) {
        for (const key of CITY_KEYS) {
          const daily = cached[key]
          if (daily) cities[key] = { daily, fetchedAt: cached.fetchedAt, stale }
        }
      }
      return { status: 'ready', cities }
    }

    // 缓存新鲜（3 小时内）→ 直接用，不重复请求
    if (cached && Date.now() - cached.fetchedAt < CACHE_TTL) {
      setState(fromCache(false))
      return
    }

    Promise.allSettled(CITY_KEYS.map((key) => fetchCity(key))).then((results) => {
      if (cancelled) return
      const now = Date.now()
      const cities: Partial<Record<CityKey, CityData>> = {}
      const toStore: CacheShape = { fetchedAt: now }
      results.forEach((r, i) => {
        const key = CITY_KEYS[i]
        if (r.status === 'fulfilled') {
          cities[key] = { daily: r.value, fetchedAt: now, stale: false }
          toStore[key] = r.value
        } else if (cached && cached[key]) {
          // 请求失败但有过期缓存 → 兜底展示，标记 stale
          cities[key] = { daily: cached[key]!, fetchedAt: cached.fetchedAt, stale: true }
          toStore[key] = cached[key]!
        }
      })
      // 至少有一个城市成功（或有旧缓存可续存）才写缓存
      if (Object.keys(toStore).length > 1) {
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify(toStore))
        } catch {
          /* 存储失败不影响展示 */
        }
      }
      setState({ status: 'ready', cities })
    })

    return () => {
      cancelled = true
    }
  }, [])

  return state
}

// ── 时区安全的日期差（固定按 Asia/Tokyo，不受用户手机时区影响）─────
const tokyoDayFmt = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Tokyo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

function daysUntil(targetDate: string): number {
  const today = tokyoDayFmt.format(new Date()) // YYYY-MM-DD（东京）
  const ms = Date.parse(`${targetDate}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)
  return Math.round(ms / 86400000)
}

function fmtHM(ts: number): string {
  const d = new Date(ts)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

// ── WMO weather_code → emoji + 中文 ─────────────────────────────
function wmoInfo(code: number): { emoji: string; label: string } {
  if (code === 0) return { emoji: '☀️', label: '晴' }
  if (code <= 2) return { emoji: '🌤️', label: '晴间多云' }
  if (code === 3) return { emoji: '☁️', label: '多云' }
  if (code === 45 || code === 48) return { emoji: '🌫️', label: '雾' }
  if (code >= 51 && code <= 57) return { emoji: '🌦️', label: '毛毛雨' }
  if (code >= 61 && code <= 67) return { emoji: '🌧️', label: '雨' }
  if (code >= 71 && code <= 77) return { emoji: '❄️', label: '雪' }
  if (code >= 80 && code <= 82) return { emoji: '🌦️', label: '阵雨' }
  if (code === 85 || code === 86) return { emoji: '🌨️', label: '阵雪' }
  if (code >= 95 && code <= 99) return { emoji: '⛈️', label: '雷雨' }
  return { emoji: '🌡️', label: '—' }
}

// ── 穿衣提示（本地规则，所有状态都显示）─────────────────────────
function clothingHint(maxT: number): string {
  if (maxT <= -5) return '🧣 厚羽绒+毛衣，暖宝宝和防滑靴别忘'
  if (maxT <= 0) return '🧣 羽绒服+围巾手套，注意防滑'
  if (maxT <= 5) return '🧣 大衣+毛衣即可，早晚加围巾'
  return '🧥 薄外套就够'
}

// ── 小部件 ─────────────────────────────────────────────────────
function ClimateBadge() {
  return (
    <span className="ml-1.5 inline-flex rounded-full bg-slate-200 px-2 py-0.5 align-middle text-[11px] font-medium text-slate-600">
      气候参考
    </span>
  )
}

function ClothingBar({ maxT }: { maxT: number }) {
  return (
    <p className="mt-3 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs leading-relaxed text-amber-700">
      {clothingHint(maxT)}
    </p>
  )
}

interface CardFaceProps {
  emoji: string
  label: string
  cityName: string
  cityNote?: string
  badge?: boolean
  tmax: number
  tmin: number
  precipText: string
}

function CardFace({ emoji, label, cityName, cityNote, badge, tmax, tmin, precipText }: CardFaceProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <span className="text-[32px] leading-none">{emoji}</span>
        <div className="flex flex-col">
          <span className="text-[15px] font-bold text-slate-800">
            {label}
            {badge && <ClimateBadge />}
          </span>
          <span className="text-[11px] text-slate-400">
            {cityName}
            {cityNote && <span> {cityNote}</span>}
          </span>
        </div>
      </div>
      <div className="text-right">
        <div>
          <span className="text-2xl font-bold tabular-nums text-slate-800">{tmax}°</span>
          <span className="text-slate-300"> / </span>
          <span className="text-base font-medium tabular-nums text-slate-400">{tmin}°</span>
        </div>
        <div className="text-[11px] tabular-nums text-sky-600">{precipText}</div>
      </div>
    </div>
  )
}

function WeatherSkeleton() {
  return (
    <div className="mt-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="h-8 w-8 animate-pulse rounded-full bg-slate-200" />
          <div className="flex flex-col gap-1.5">
            <span className="h-3.5 w-16 animate-pulse rounded bg-slate-200" />
            <span className="h-2.5 w-10 animate-pulse rounded bg-slate-200" />
          </div>
        </div>
        <div className="ml-auto flex flex-col items-end gap-1.5">
          <span className="h-6 w-20 animate-pulse rounded bg-slate-200" />
          <span className="h-2.5 w-14 animate-pulse rounded bg-slate-200" />
        </div>
      </div>
      <div className="mt-3 h-[34px] animate-pulse rounded-lg bg-slate-100" />
    </div>
  )
}

// ── 天气卡主体 ───────────────────────────────────────────────────
export default function WeatherCard({ dayId, weather }: { dayId: number; weather: WeatherState }) {
  const cityKey = DAY_CITY[dayId] ?? 'sapporo'
  const city = CITIES[cityKey]
  const cityNote = DAY_CITY_NOTE[dayId]
  const target = TRIP_DATES[dayId - 1]
  const d = daysUntil(target)
  const climate = climateReference[cityKey]

  // past：今天（东京）已晚于行程日 → 整卡不渲染
  if (d < 0) return null

  const climateCard = (copy: string) => (
    <div className="mt-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
      <CardFace
        emoji="❄️"
        label="常年气候"
        cityName={city.name}
        cityNote={cityNote}
        badge
        tmax={climate.high}
        tmin={climate.low}
        precipText={`💧 降水概率约 ${climate.precipChance}%`}
      />
      <ClothingBar maxT={climate.high} />
      <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">{copy}</p>
    </div>
  )

  // too-early：出发前 16 天以上 → 直接给气候参考，无需等请求
  if (d > 16) {
    return climateCard('📅 实时预报将在出发前 16 天开放，以下是 1 月上旬常年气候参考')
  }

  if (weather.status === 'loading') return <WeatherSkeleton />

  const data = weather.cities[cityKey]

  // 请求失败/超时且无缓存 → 降级为气候参考
  if (!data) {
    return climateCard('☃️ 天气服务暂时连不上，先给你看常年气候参考 🧣')
  }

  const idx = data.daily.time.indexOf(target)
  // 响应中无目标日期 → too-early
  if (idx < 0) {
    return climateCard('📅 实时预报将在出发前 16 天开放，以下是 1 月上旬常年气候参考')
  }

  // forecast：实时数据（或过期缓存兜底）
  const { emoji, label } = wmoInfo(Number(data.daily.weather_code[idx]))
  const tmax = Math.round(Number(data.daily.temperature_2m_max[idx]))
  const tmin = Math.round(Number(data.daily.temperature_2m_min[idx]))
  const precip = data.daily.precipitation_probability_max[idx]

  return (
    <div className="mt-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
      <CardFace
        emoji={emoji}
        label={label}
        cityName={city.name}
        cityNote={cityNote}
        tmax={tmax}
        tmin={tmin}
        precipText={`💧 降水 ${precip ?? '—'}%`}
      />
      <ClothingBar maxT={tmax} />
      {data.stale ? (
        <p className="mt-2 text-right text-[10px] text-amber-600/80">
          ⚠️ 数据可能偏旧 · 更新于 {fmtHM(data.fetchedAt)}
        </p>
      ) : (
        <p className="mt-2 text-right text-[10px] text-slate-300">
          更新于 {fmtHM(data.fetchedAt)} · Open-Meteo
        </p>
      )}
    </div>
  )
}
