import { useMemo } from 'react'
import { Sparkles, AlertTriangle, CheckCircle2, TrendingUp, Info, ShieldAlert, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore'
import { formatCurrency, toNPR } from '../lib/finance'

interface AdviceItem {
  id: string
  title: string
  message: string
  severity: 'critical' | 'warning' | 'info' | 'positive'
  actionLabel?: string
  actionPath?: string
}

export default function Advice() {
  const navigate = useNavigate()
  const {
    getFinancialSummary,
    budgets,
    upcomingPayments,
    debts,
    savingsGoals,
    transactions,
    categories
  } = useStore()

  const summary = getFinancialSummary()

  const adviceList: AdviceItem[] = useMemo(() => {
    const list: AdviceItem[] = []

    // 1. Deficit check
    if (summary.expensesThisMonth > summary.incomeThisMonth && summary.incomeThisMonth > 0) {
      list.push({
        id: 'burn_rate',
        severity: 'critical',
        title: 'Monthly Cash Burn Alert',
        message: `You have spent ${formatCurrency(summary.expensesThisMonth)} this month against an income of ${formatCurrency(summary.incomeThisMonth)}. You are in a cash flow deficit of ${formatCurrency(summary.expensesThisMonth - summary.incomeThisMonth)}.`,
        actionLabel: 'Adjust Money Planner',
        actionPath: '/planner'
      })
    }

    // 2. Overdue debts
    const overdue = debts.filter(d => !d.isSettled && d.expectedReturnDate && d.expectedReturnDate < Date.now())
    if (overdue.length > 0) {
      const overdueSum = overdue.reduce((sum, d) => sum + (d.totalAmount - d.amountSettled), 0)
      list.push({
        id: 'overdue_debts',
        severity: 'critical',
        title: 'Overdue Loan Obligations',
        message: `You have ${overdue.length} loan payment(s) totaling ${formatCurrency(overdueSum)} past their promised return date. Prioritize settling peer obligations to maintain credibility.`,
        actionLabel: 'View Debts',
        actionPath: '/debts'
      })
    }

    // 3. High Debt Ratio
    if (summary.totalBalance > 0 && summary.totalBorrowedRemaining > (summary.totalBalance * 0.4)) {
      list.push({
        id: 'high_debt_ratio',
        severity: 'warning',
        title: 'High Debt-to-Asset Ratio',
        message: `Your outstanding debt (${formatCurrency(summary.totalBorrowedRemaining)}) accounts for more than 40% of your total liquid balance (${formatCurrency(summary.totalBalance)}). Avoid taking new loans until this clears.`,
        actionLabel: 'Manage Debts',
        actionPath: '/debts'
      })
    }

    // 4. Upcoming Bills Due Soon
    const soonBills = upcomingPayments.filter(p => !p.isPaid && p.dueDate - Date.now() <= 4 * 24 * 60 * 60 * 1000 && p.dueDate >= Date.now())
    if (soonBills.length > 0) {
      const billsTotal = soonBills.reduce((s, p) => s + p.amount, 0)
      list.push({
        id: 'bills_soon',
        severity: 'warning',
        title: 'Imminent Scheduled Invoices',
        message: `You have ${soonBills.length} bill(s) totaling ${formatCurrency(billsTotal)} due within the next 4 days. Keep this amount reserved in your payment account.`,
        actionLabel: 'Pay Bills',
        actionPath: '/payments'
      })
    }

    // 5. Positive Savings Rate
    if (summary.incomeThisMonth > 0 && summary.actualSavings > (summary.incomeThisMonth * 0.25)) {
      list.push({
        id: 'great_savings',
        severity: 'positive',
        title: 'Outstanding Savings Rate (+25%)',
        message: `You have saved ${formatCurrency(summary.actualSavings)} this month (${Math.round((summary.actualSavings / summary.incomeThisMonth) * 100)}% of income). Consider funneling surplus cash into your Savings Goals or Emergency Fund.`,
        actionLabel: 'Fund Savings Goals',
        actionPath: '/savings'
      })
    }

    // 6. Non-essential spending check
    const totalExpenses = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
    const nonEssentialExpenses = transactions.filter(t => t.type === 'expense' && !t.isEssential).reduce((s, t) => s + t.amount, 0)
    if (totalExpenses > 0 && nonEssentialExpenses / totalExpenses > 0.4) {
      list.push({
        id: 'discretionary_spend',
        severity: 'warning',
        title: 'Discretionary Spending Exceeds 40%',
        message: `${Math.round((nonEssentialExpenses / totalExpenses) * 100)}% of your expenses have gone into non-essential wants. Take a No-Spend Challenge to reclaim lost savings.`,
        actionLabel: 'Start No-Spend Challenge',
        actionPath: '/challenge'
      })
    }

    // 7. General Healthy State
    if (list.length === 0) {
      list.push({
        id: 'all_good',
        severity: 'positive',
        title: 'Finances in Excellent Balance',
        message: 'Your current spending pace, debt load, and liquidity are all well within optimal thresholds. Keep logging every transaction!',
        actionLabel: 'Open Dashboard',
        actionPath: '/'
      })
    }

    return list
  }, [summary, debts, upcomingPayments, transactions])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Smart Money Advice
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
          Algorithmic personal financial advisor built from your actual ledger history
        </p>
      </div>

      {/* Advice List */}
      <div className="space-y-4">
        {adviceList.map(item => {
          const isCritical = item.severity === 'critical'
          const isWarning = item.severity === 'warning'
          const isPositive = item.severity === 'positive'

          return (
            <div
              key={item.id}
              className={`p-5 rounded-2xl border transition-all ${
                isCritical
                  ? 'bg-red-500/10 border-red-500/20 text-red-950 dark:text-red-200'
                  : isWarning
                  ? 'bg-amber-500/10 border-amber-500/20 text-amber-950 dark:text-amber-200'
                  : isPositive
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-950 dark:text-emerald-200'
                  : 'bg-blue-500/10 border-blue-500/20 text-blue-950 dark:text-blue-200'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  isCritical ? 'bg-red-500/20 text-red-500' :
                  isWarning ? 'bg-amber-500/20 text-amber-500' :
                  isPositive ? 'bg-emerald-500/20 text-emerald-500' :
                  'bg-blue-500/20 text-blue-500'
                }`}>
                  {isCritical ? <AlertTriangle size={18} /> :
                   isWarning ? <ShieldAlert size={18} /> :
                   isPositive ? <CheckCircle2 size={18} /> :
                   <Info size={18} />}
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-bold">{item.title}</h3>
                  <p className="text-xs opacity-90 mt-1 leading-relaxed">{item.message}</p>

                  {item.actionLabel && item.actionPath && (
                    <button
                      onClick={() => navigate(item.actionPath!)}
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold underline hover:opacity-80"
                    >
                      <span>{item.actionLabel}</span>
                      <ArrowRight size={13} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
