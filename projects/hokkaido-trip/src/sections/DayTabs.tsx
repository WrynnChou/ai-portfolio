import { useEffect, useRef, useState } from 'react'
import { dayPlans, type DayPlan, type TimelineItem } from '@/data/itinerary'
import { details, mapQueries, type DetailImage } from '@/data/details'
import WeatherCard, { useWeather, type WeatherState } from '@/sections/WeatherCard'

const tagStyle: Record<string, string> = {
  美食: 'bg-orange-100 text-orange-700',
  景点: 'bg-sky-100 text-sky-700',
  交通: 'bg-slate-200 text-slate-600',
  温泉: 'bg-rose-100 text-rose-700',
  购物: 'bg-violet-100 text-violet-700',
  住宿: 'bg-emerald-100 text-emerald-700',
}

// 展开/收起共用的小箭头
function Chevron({ open }: { open: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`text-lg leading-none text-slate-300 transition-transform duration-[250ms] ease-out ${
        open ? 'rotate-180' : ''
      }`}
    >
      ⌄
    </span>
  )
}

interface TimelineCardProps {
  item: TimelineItem
  cardKey: string
  expanded: boolean
  onToggle: (key: string) => void
}

function TimelineCard({ item, cardKey, expanded, onToggle }: TimelineCardProps) {
  const detail = item.detailKey ? details[item.detailKey] : undefined
  const mapQuery = item.detailKey ? mapQueries[item.detailKey] : undefined
  const detailId = `detail-${cardKey}`
  // 收起态不渲染 img（不发起请求）；展开过后保持挂载，收起不再卸载
  const [imgMounted, setImgMounted] = useState(false)
  useEffect(() => {
    if (expanded) setImgMounted(true)
  }, [expanded])

  return (
    <li className="relative pl-16">
      {/* 时间轴 */}
      <span className="absolute left-0 top-4 w-12 text-right font-mono text-xs font-semibold text-slate-500">
        {item.time}
      </span>
      <span className="absolute left-[52px] top-5 h-2.5 w-2.5 rounded-full border-2 border-sky-400 bg-white" />
      <span className="absolute bottom-0 left-[56px] top-8 w-px bg-sky-200" />

      <div className="mb-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
        {detail ? (
          // 标题区整行变 button（-m-1 p-1 扩大热区，视觉不变）
          <button
            type="button"
            onClick={() => onToggle(cardKey)}
            aria-expanded={expanded}
            aria-controls={detailId}
            className="-m-1 min-h-[44px] w-full select-none rounded-lg p-1 text-left [-webkit-tap-highlight-color:transparent] active:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <span className="flex items-start justify-between gap-2">
              <span className="text-[15px] font-bold leading-snug text-slate-800">{item.title}</span>
              <span className="flex shrink-0 items-center gap-1">
                {item.tag && (
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${tagStyle[item.tag]}`}>
                    {item.tag}
                  </span>
                )}
                <Chevron open={expanded} />
              </span>
            </span>
          </button>
        ) : (
          // 无 detailKey 的卡片：与原来像素级一致
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-[15px] font-bold leading-snug text-slate-800">{item.title}</h3>
            {item.tag && (
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${tagStyle[item.tag]}`}>
                {item.tag}
              </span>
            )}
          </div>
        )}
        {item.desc && (
          <p className="mt-1.5 whitespace-pre-line text-[13px] leading-relaxed text-slate-600">{item.desc}</p>
        )}
        {item.tip && (
          <p className="mt-2 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs leading-relaxed text-amber-700">
            💡 {item.tip}
          </p>
        )}

        {mapQuery && (
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1 rounded-full bg-sky-50 px-3 py-1.5 text-[11px] font-medium text-sky-700 active:bg-sky-100"
          >
            📍 Google Maps 导航
          </a>
        )}

        {detail && (
          // 详情容器：插在 tip 之后、底部行之前，grid-rows 动画
          <div
            className={`grid transition-[grid-template-rows] duration-[250ms] ease-out ${
              expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
            }`}
          >
            <div className="min-h-0 overflow-hidden">
              <div
                id={detailId}
                className={`space-y-3 pt-3 transition-opacity duration-150 ease-out ${
                  expanded ? 'opacity-100 delay-100' : 'opacity-0'
                }`}
              >
                {detail.image && (
                  <div>
                    {imgMounted && (
                      <img
                        src={detail.image.src}
                        alt={detail.image.alt}
                        width={800}
                        height={450}
                        loading="lazy"
                        decoding="async"
                        className="aspect-video w-full rounded-xl object-cover"
                      />
                    )}
                    <p className="mt-1 text-right text-[10px] leading-4 text-slate-400">
                      📷{' '}
                      {detail.image.sourceUrl ? (
                        <>
                          <a
                            href={detail.image.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline decoration-slate-300 underline-offset-2"
                          >
                            {detail.image.credit}
                          </a>{' '}
                          / {detail.image.license}
                        </>
                      ) : (
                        detail.image.credit
                      )}
                    </p>
                  </div>
                )}
                <p className="text-[13px] leading-relaxed text-slate-600">{detail.intro}</p>
                <div>
                  <p className="text-[11px] font-semibold tracking-wide text-slate-400">亮点</p>
                  <ul className="mt-1.5 space-y-1.5">
                    {detail.highlights.map((h) => (
                      <li key={h} className="flex items-baseline gap-1.5 text-[13px] leading-relaxed text-slate-600">
                        <span className="shrink-0 text-sky-400">•</span>
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
                {detail.facts && (
                  <dl className="mt-1.5 divide-y divide-slate-100 border-y border-slate-100">
                    {detail.facts.map((f) => (
                      <div key={f.label} className="flex gap-3 py-1.5 text-xs leading-relaxed">
                        <dt className="w-16 shrink-0 text-slate-400">{f.label}</dt>
                        <dd className="min-w-0 flex-1 text-slate-600">{f.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            </div>
          </div>
        )}

        {detail && (
          // 底部提示行：永远是卡片内最后元素
          <button
            type="button"
            onClick={() => onToggle(cardKey)}
            aria-expanded={expanded}
            aria-controls={detailId}
            className="mt-2 flex w-full select-none items-center justify-center gap-1 rounded-lg border-t border-dashed border-slate-100 py-1.5 text-[11px] text-slate-400 [-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            {expanded ? '收起详情' : '查看详情'}
            <span
              aria-hidden="true"
              className={`transition-transform duration-[250ms] ease-out ${expanded ? 'rotate-180' : ''}`}
            >
              ⌄
            </span>
          </button>
        )}
      </div>
    </li>
  )
}

// 单个 Day 的全部内容（标题渐变卡 + 天气卡 + 时间轴 + 备注）
function DayContent({
  day,
  weather,
  expandedCards,
  onToggleCard,
}: {
  day: DayPlan
  weather: WeatherState
  expandedCards: ReadonlySet<string>
  onToggleCard: (key: string) => void
}) {
  return (
    <div>
      {/* 当日标题 */}
      <div className="mt-3 rounded-2xl bg-gradient-to-r from-[#1e3a5f] to-[#3a5a80] p-4 text-white shadow">
        <p className="text-xs text-sky-200">{day.date} · {day.weekday}</p>
        <h2 className="mt-1 text-lg font-bold">{day.theme}</h2>
        <p className="mt-0.5 text-xs text-sky-100/80">{day.subtitle}</p>
      </div>

      {/* 当日天气卡 */}
      <WeatherCard dayId={day.id} weather={weather} />

      {/* 时间轴 */}
      <ul className="mt-5">
        {day.items.map((item, i) => {
          const cardKey = `${day.id}:${i}`
          return (
            <TimelineCard
              key={cardKey}
              item={item}
              cardKey={cardKey}
              expanded={expandedCards.has(cardKey)}
              onToggle={onToggleCard}
            />
          )
        })}
      </ul>

      {day.note && (
        <p className="mb-6 rounded-xl border border-sky-100 bg-sky-50 px-4 py-3 text-xs leading-relaxed text-sky-800">
          📌 {day.note}
        </p>
      )}
    </div>
  )
}

// 图片版权清单：从行程数据自动汇总（按图片 src 去重，共用图只列一次）
interface CreditEntry {
  title: string
  image: DetailImage
}

function collectCredits(): CreditEntry[] {
  const seen = new Map<string, CreditEntry>()
  for (const day of dayPlans) {
    for (const item of day.items) {
      if (!item.detailKey) continue
      const d = details[item.detailKey]
      if (d?.image && !seen.has(d.image.src)) {
        seen.set(d.image.src, { title: item.title, image: d.image })
      }
    }
  }
  return [...seen.values()]
}

const creditEntries = collectCredits()

function ImageCredits() {
  const [open, setOpen] = useState(false)
  return (
    <div id="image-credits" className="mt-8">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="image-credits-panel"
        className="flex w-full items-center justify-between rounded-2xl border border-slate-100 bg-white p-4 text-left shadow-sm"
      >
        <span className="text-[13px] font-semibold text-slate-600">📷 图片说明（{creditEntries.length}）</span>
        <Chevron open={open} />
      </button>
      <div
        className={`grid transition-[grid-template-rows] duration-[250ms] ease-out ${
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <ul id="image-credits-panel" className="space-y-1.5 px-4 pb-4 pt-1">
            {creditEntries.map(({ title, image }) => (
              <li key={image.src} className="text-[11px] leading-relaxed text-slate-400">
                {title} —{' '}
                {image.sourceUrl ? (
                  <>
                    <a
                      href={image.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline decoration-slate-200 underline-offset-2"
                    >
                      {image.credit}
                    </a>{' '}
                    / {image.license}
                  </>
                ) : (
                  image.credit
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

export default function DayTabs() {
  const [active, setActive] = useState(0)
  const [expandedCards, setExpandedCards] = useState<ReadonlySet<string>>(new Set())
  const weather = useWeather()

  const pillRefs = useRef<(HTMLButtonElement | null)[]>([])
  const stickyRef = useRef<HTMLDivElement>(null)
  const stripRef = useRef<HTMLDivElement>(null)
  const scrollRaf = useRef<number | null>(null)
  // 程序化滚动（点 pill / 键盘）的目标 index；期间不回写 active，避免 pill 闪烁
  const programmatic = useRef<number | null>(null)
  const activeRef = useRef(active)
  activeRef.current = active

  const toggleCard = (key: string) => {
    setExpandedCards((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  // 原生横滑：scroll 事件 rAF 节流，滑到接近整天时同步激活的 Day
  const onStripScroll = () => {
    if (scrollRaf.current !== null) return
    scrollRaf.current = requestAnimationFrame(() => {
      scrollRaf.current = null
      const strip = stripRef.current
      if (!strip) return
      const w = strip.clientWidth
      if (w <= 0) return
      const sl = strip.scrollLeft
      if (programmatic.current !== null) {
        if (Math.abs(sl - programmatic.current * w) < 2) programmatic.current = null
        return
      }
      const i = Math.round(sl / w)
      if (i !== activeRef.current && i >= 0 && i < dayPlans.length) setActive(i)
    })
  }

  // 点 pill / 键盘：平滑滚动到对应 Day
  const goToDay = (i: number) => {
    const strip = stripRef.current
    if (!strip) return
    programmatic.current = i
    strip.scrollTo({ left: i * strip.clientWidth, behavior: 'smooth' })
    setActive(i)
  }

  // 切 Day 时重置展开态；若页面已滚过内容顶部，纵向瞬移回内容顶部
  useEffect(() => {
    setExpandedCards(new Set())
    const strip = stripRef.current
    const sticky = stickyRef.current
    if (strip && sticky) {
      const y = strip.getBoundingClientRect().top + window.scrollY - sticky.offsetHeight - 56
      if (window.scrollY > y + 8) {
        window.scrollTo({ top: Math.max(0, y), behavior: 'instant' as ScrollBehavior })
      }
    }
  }, [active])

  // pill 激活项平滑滚动到可视区中央
  useEffect(() => {
    pillRefs.current[active]?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }, [active])

  // 键盘 ←/→ 切换（输入框内忽略）
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return
      if (e.key === 'ArrowLeft') goToDay(Math.max(0, activeRef.current - 1))
      else if (e.key === 'ArrowRight') goToDay(Math.min(dayPlans.length - 1, activeRef.current + 1))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 卸载清理 rAF
  useEffect(() => {
    return () => {
      if (scrollRaf.current !== null) cancelAnimationFrame(scrollRaf.current)
    }
  }, [])

  return (
    <section className="mx-auto max-w-md px-4">
      {/* 吸顶日期选择 */}
      <div ref={stickyRef} className="sticky top-14 z-10 -mx-4 bg-slate-50/95 px-4 pb-2 pt-3 backdrop-blur-sm">
        <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
          {dayPlans.map((d, i) => (
            <button
              key={d.id}
              ref={(el) => {
                pillRefs.current[i] = el
              }}
              onClick={() => goToDay(i)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                i === active ? 'bg-[#1e3a5f] text-white shadow' : 'bg-white text-slate-500 shadow-sm'
              }`}
            >
              Day{d.id} <span className="text-[11px] font-normal opacity-80">{d.date}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 滑动内容区：浏览器原生横滑 + scroll-snap，5 天全部平铺挂载、随滑随见、自带惯性与回弹 */}
      <div
        ref={stripRef}
        onScroll={onStripScroll}
        onTouchStart={() => {
          programmatic.current = null // 用户手指接管，取消程序化跟随
        }}
        className="-mx-4 flex snap-x snap-mandatory overflow-x-auto"
        style={{ scrollbarWidth: 'none', overscrollBehaviorX: 'contain' }}
      >
        {dayPlans.map((day, i) => (
          <div key={day.id} aria-hidden={i !== active} className="w-full shrink-0 snap-center px-4">
            <DayContent
              day={day}
              weather={weather}
              expandedCards={expandedCards}
              onToggleCard={toggleCard}
            />
          </div>
        ))}
      </div>

      {/* 图片版权清单（时间轴之后，section 容器已含 mx-auto） */}
      <ImageCredits />
    </section>
  )
}
