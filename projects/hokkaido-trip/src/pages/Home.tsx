import { Link } from 'react-router'
import Hero from '@/sections/Hero'
import BookingTracker from '@/sections/BookingTracker'
import { tripMeta } from '@/data/itinerary'
import '../App.css'

const menuItems = [
  { emoji: '🗓️', title: '每日安排', subtitle: 'Day1–5 完整行程时间轴', to: '/days' },
  { emoji: '🏨', title: '札幌酒店', subtitle: 'JR 站步行圈 18 家 · 跳实时价', to: '/hotels' },
  { emoji: '✅', title: '任务进度', subtitle: '两人同步看的筹备看板', to: '/progress' },
  { emoji: '🆘', title: '问路卡 · 应急', subtitle: '打车给司机看 + 紧急电话', to: '/sos' },
  { emoji: '🎬', title: '拍摄灵感', subtitle: 'Vlog 模板 + 合照方法 + 必拍清单', to: '/vlog' },
  { emoji: '🧳', title: '行前清单', subtitle: '出发前逐项打勾', to: '/checklist' },
  { emoji: '⚠️', title: '关键提醒', subtitle: '必须知道的事', to: '/tips' },
  { emoji: '🔄', title: '备选方案', subtitle: '天气不好怎么办', to: '/backup' },
  { emoji: '💰', title: '预算估算', subtitle: '2 人合计花费', to: '/budget' },
  { emoji: '🎆', title: '攻略卡片', subtitle: '花火大会等可选玩法', to: '/guides' },
]

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50">
      <Hero />
      <div className="mx-auto max-w-md px-4 pb-10 pt-8">
        <nav className="space-y-3">
          {menuItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="flex w-full items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 text-left shadow-sm transition-all hover:border-slate-200 hover:shadow active:scale-[0.98] active:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <span className="shrink-0 text-2xl">{item.emoji}</span>
              <span className="flex flex-col">
                <span className="text-[15px] font-bold text-slate-800">{item.title}</span>
                <span className="mt-0.5 text-xs text-slate-500">{item.subtitle}</span>
              </span>
              <span className="ml-auto text-lg text-slate-300">›</span>
            </Link>
          ))}
        </nav>

        <BookingTracker />

        <footer className="mt-10 text-center text-[11px] leading-relaxed text-slate-400">
          <p>价格为 2026 年 11 月查询的公开信息，出发前请再次确认各景点官网与 JR 北海道公告</p>
          <p className="mt-1">最后更新：{tripMeta.updatedAt} · 给最爱的你 ❄️</p>
          <p className="mt-2 text-[10px] text-slate-400">行程页插图为 AI 生成示意图，非实景照片</p>
        </footer>
      </div>
    </main>
  )
}
