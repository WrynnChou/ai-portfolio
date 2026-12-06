import SubHeader from '@/components/SubHeader'
import Tips from '@/sections/Tips'

export default function TipsPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <SubHeader title="关键提醒" />
      <div className="pb-16 pt-6">
        <Tips />
      </div>
    </main>
  )
}
