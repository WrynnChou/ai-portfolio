import SubHeader from '@/components/SubHeader'
import Budget from '@/sections/Budget'
import ExchangeRate from '@/sections/ExchangeRate'

export default function BudgetPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <SubHeader title="预算估算" />
      <div className="pb-4 pt-6">
        <Budget />
      </div>
      <div className="pb-16">
        <ExchangeRate />
      </div>
    </main>
  )
}
