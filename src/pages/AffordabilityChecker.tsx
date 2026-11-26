import { useState } from 'react'
import { ShieldCheck, AlertCircle, CheckCircle2, XCircle, ArrowRight, Wallet } from 'lucide-react'
import { useStore } from '../store/useStore'
import { formatCurrency, toPaisa, toNPR } from '../lib/finance'

export default function AffordabilityChecker() {
  const {
    getFinancialSummary,
    upcomingPayments,
    savingsGoals,
    categories
  } = useStore()

  const summary = getFinancialSummary()

  const [testAmount, setTestAmount] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [purpose, setPurpose] = useState('')
  const [evaluated, setEvaluated] = useState(false)

  // Upcoming unpaid bills
  const reservedForBills = upcomingPayments
    .filter(p => !p.isPaid)
    .reduce((s, p) => s + p.amount, 0)

  // Current liquid spendable after debts & bills
  const netSpendable = Math.max(0, summary.totalBalance - summary.totalBorrowedRemaining - reservedForBills)

  const parsedAmountPaisa = toPaisa(parseFloat(testAmount) || 0)

  // Decision logic
  let status: 'green' | 'yellow' | 'red' = 'green'
  let reason = ''

  if (parsedAmountPaisa > summary.totalBalance) {
    status = 'red'
    reason = `You do not have enough total cash (${formatCurrency(summary.totalBalance)}) to cover this purchase.`
  } else if (parsedAmountPaisa > netSpendable) {
    status = 'red'
    reason = `This purchase would invade ${formatCurrency(parsedAmountPaisa - netSpendable)} of reserved funds meant for upcoming debt repayments or bills.`
  } else if (parsedAmountPaisa > netSpendable * 0.35) {
    status = 'yellow'
    reason = `This purchase consumes ${Math.round((parsedAmountPaisa / netSpendable) * 100)}% of your entire spendable liquidity (${formatCurrency(netSpendable)}). Your daily spending allowance for the rest of the month will drop drastically.`
  } else {
    status = 'green'
    reason = `You can safely afford this purchase! You will still retain ${formatCurrency(netSpendable - parsedAmountPaisa)} in flexible spendable reserves.`
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Can I Afford This?
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
          Real-time pre-purchase sanity check protecting your essential reserves
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Input Form */}
        <div className="financial-card p-5 space-y-4">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Purchase Evaluation Request
          </h2>

          <div>
            <label className="label-field">How much does it cost? (NPR)</label>
            <input
              type="number"
              step="0.01"
              placeholder="e.g. 1500"
              value={testAmount}
              onChange={(e) => {
                setTestAmount(e.target.value)
                setEvaluated(true)
              }}
              className="input-field text-xl font-bold"
            />
          </div>

          <div>
            <label className="label-field">What is it for? (Description)</label>
            <input
              type="text"
              placeholder="e.g. Shoes, Dinner with friends, Gadget"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label className="label-field">Expense Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="input-field text-xs py-2"
            >
              <option value="">Select category...</option>
              {categories.filter(c => c.type === 'expense').map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Liquid breakdown reminder */}
          <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200/60 dark:border-zinc-800/60 space-y-1.5 text-xs">
            <div className="flex justify-between text-zinc-500">
              <span>Total Liquid Balance:</span>
              <span className="font-semibold text-zinc-800 dark:text-zinc-200">{formatCurrency(summary.totalBalance)}</span>
            </div>
            <div className="flex justify-between text-zinc-500">
              <span>Reserved for Bills & Debt:</span>
              <span className="font-semibold text-red-500">-{formatCurrency(reservedForBills + summary.totalBorrowedRemaining)}</span>
            </div>
            <div className="flex justify-between font-bold border-t border-zinc-200/60 dark:border-zinc-700/60 pt-1 text-zinc-900 dark:text-zinc-100">
              <span>True Spendable Cushion:</span>
              <span className="text-emerald-500">{formatCurrency(netSpendable)}</span>
            </div>
          </div>
        </div>

        {/* Dynamic Verdict Card */}
        <div className="flex flex-col justify-center">
          {!testAmount || parseFloat(testAmount) <= 0 ? (
            <div className="financial-card py-16 text-center text-zinc-400 text-xs">
              Enter an amount on the left to compute affordability against your real-time bank and cash accounts.
            </div>
          ) : (
            <div className={`p-6 rounded-3xl border transition-all ${
              status === 'green'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-950 dark:text-emerald-200'
                : status === 'yellow'
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-950 dark:text-amber-200'
                : 'bg-red-500/10 border-red-500/30 text-red-950 dark:text-red-200'
            }`}>
              <div className="flex items-center gap-3">
                {status === 'green' && <CheckCircle2 size={32} className="text-emerald-500" />}
                {status === 'yellow' && <AlertCircle size={32} className="text-amber-500" />}
                {status === 'red' && <XCircle size={32} className="text-red-500" />}

                <div>
                  <span className="text-xs font-bold uppercase tracking-wider opacity-70">
                    Decision Verdict
                  </span>
                  <h3 className="text-xl font-black">
                    {status === 'green' && 'Affordable'}
                    {status === 'yellow' && 'Affordable with Caution'}
                    {status === 'red' && 'Not Recommended'}
                  </h3>
                </div>
              </div>

              <p className="text-xs sm:text-sm mt-4 leading-relaxed opacity-90">
                {reason}
              </p>

              <div className="mt-6 pt-4 border-t border-current/20 flex justify-between text-xs font-semibold">
                <span>Remaining Spendable After Purchase:</span>
                <span>{formatCurrency(Math.max(0, netSpendable - parsedAmountPaisa))}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
