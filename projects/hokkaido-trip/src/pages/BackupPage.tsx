import SubHeader from '@/components/SubHeader'
import Backup from '@/sections/Backup'

export default function BackupPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <SubHeader title="备选方案" />
      <div className="pb-16 pt-6">
        <Backup />
      </div>
    </main>
  )
}
