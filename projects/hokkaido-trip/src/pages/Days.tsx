import SubHeader from '@/components/SubHeader'
import DayTabs from '@/sections/DayTabs'

export default function Days() {
  return (
    <main className="min-h-screen bg-slate-50">
      <SubHeader title="每日安排" />
      <div className="pb-16 pt-6">
        <DayTabs />
      </div>
    </main>
  )
}
