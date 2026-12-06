import SubHeader from '@/components/SubHeader'
import Checklist from '@/sections/Checklist'

export default function ChecklistPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <SubHeader title="行前清单" />
      <div className="pb-16 pt-6">
        <Checklist />
      </div>
    </main>
  )
}
