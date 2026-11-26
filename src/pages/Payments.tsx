import { useState } from 'react'
import { CalendarClock, Plus, CheckCircle2, Clock, Trash2, AlertCircle } from 'lucide-react'
import { useStore } from '../store/useStore'
import { formatCurrency, formatDate, toPaisa, toNPR, daysUntil } from '../lib/finance'
import { Modal } from '../components/ui/Modal'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import type { UpcomingPayment } from '../types'

export default function Payments() {
  const {
    upcomingPayments,
    accounts,
    categories,
    addUpcomingPayment,
    markPaymentPaid,
    deleteUpcomingPayment,
    getFinancialSummary
  } = useStore()

  const [isAddOpen, setIsAddOpen] = useState(false)
  const [payingItem, setPayingItem] = useState<UpcomingPayment | null>(null)
  const [payAccountId, setPayAccountId] = useState(accounts[0]?.id ?? '')
  const [deletingId, setDeletingId] = useState<string | null>(null)

  // Add Payment Form
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [dueDateStr, setDueDateStr] = useState('')
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? '')
  const [categoryId, setCategoryId] = useState('')
  const [isRecurring, setIsRecurring] = useState(false)
  const [recurringFrequency, setRecurringFrequency] = useState<'weekly' | 'monthly' | 'yearly'>('monthly')

  async function handleAddPayment(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !dueDateStr) return

    const amountPaisa = toPaisa(parseFloat(amount) || 0)
    const dueMs = new Date(dueDateStr).getTime()

    await addUpcomingPayment({
      name: name.trim(),
      amount: amountPaisa,
      dueDate: dueMs,
      accountId,
      categoryId: categoryId || undefined,
      isRecurring,
      recurringFrequency: isRecurring ? recurringFrequency : undefined,
      isPaid: false
    })

    setName('')
    setAmount('')
    setDueDateStr('')
    setIsAddOpen(false)
  }

  async function handleConfirmPaid(e: React.FormEvent) {
    e.preventDefault()
    if (!payingItem) return

    await markPaymentPaid(payingItem.id, payAccountId, Date.now())
    setPayingItem(null)
  }

  const unpaidPayments = upcomingPayments.filter(p => !p.isPaid).sort((a, b) => a.dueDate - b.dueDate)
  const paidPayments = upcomingPayments.filter(p => p.isPaid)

  const totalReserved = unpaidPayments.reduce((sum, p) => sum + p.amount, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Upcoming Payments & Bills
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Auto-reserve money for college fees, mobile recharges, Wi-Fi, and recurring dues
          </p>
        </div>
        <button onClick={() => setIsAddOpen(true)} className="btn-primary text-xs sm:text-sm">
          <Plus size={16} />
          <span>Add Bill / Reminder</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="financial-card">
          <span className="text-xs text-zinc-400 uppercase font-medium">Reserved For Unpaid Bills</span>
          <div className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-100 mt-1">
            {formatCurrency(totalReserved)}
          </div>
          <div className="text-xs text-zinc-400 mt-1">Protected in your Money Planner</div>
        </div>

        <div className="financial-card">
          <span className="text-xs text-zinc-400 uppercase font-medium">Pending Invoices</span>
          <div className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 mt-1">
            {unpaidPayments.length} bills
          </div>
          <div className="text-xs text-zinc-400 mt-1">Awaiting settlement</div>
        </div>

        <div className="financial-card">
          <span className="text-xs text-zinc-400 uppercase font-medium">Settled Invoices</span>
          <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
            {paidPayments.length} paid
          </div>
          <div className="text-xs text-zinc-400 mt-1">Completed records</div>
        </div>
      </div>

      {/* Unpaid List */}
      <div className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Due Bills & Upcoming Deadlines
        </h2>

        <div className="financial-card p-0 divide-y divide-zinc-100 dark:divide-zinc-800 overflow-hidden">
          {unpaidPayments.length === 0 ? (
            <div className="p-12 text-center text-xs text-zinc-400">
              No bills pending. You're all caught up!
            </div>
          ) : (
            unpaidPayments.map(p => {
              const daysLeft = daysUntil(p.dueDate)
              const isOverdue = p.dueDate < Date.now()

              return (
                <div key={p.id} className="p-4 flex items-center justify-between hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors">
                  <div className="flex items-center gap-3.5">
                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                      isOverdue ? 'bg-red-500/10 text-red-500' :
                      daysLeft <= 3 ? 'bg-amber-500/10 text-amber-500' :
                      'bg-zinc-100 dark:bg-zinc-800 text-zinc-500'
                    }`}>
                      <CalendarClock size={18} />
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">{p.name}</h3>
                        {p.isRecurring && (
                          <span className="text-[10px] bg-blue-500/10 text-blue-500 px-1.5 py-0.2 rounded font-medium">
                            {p.recurringFrequency}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-zinc-400 flex items-center gap-1.5 mt-0.5">
                        <Clock size={12} />
                        <span>Due {formatDate(p.dueDate, 'medium')}</span>
                        <span>•</span>
                        <span className={isOverdue ? 'text-red-500 font-semibold' : daysLeft <= 3 ? 'text-amber-500 font-semibold' : ''}>
                          {isOverdue ? 'Overdue' : daysLeft === 0 ? 'Due Today' : `${daysLeft} days left`}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100">
                        {formatCurrency(p.amount)}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setPayingItem(p)
                          setPayAccountId(p.accountId || accounts[0]?.id || '')
                        }}
                        className="btn-primary text-xs py-1.5 px-3"
                      >
                        <CheckCircle2 size={14} />
                        <span>Mark Paid</span>
                      </button>
                      <button
                        onClick={() => setDeletingId(p.id)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-red-500 hover:bg-red-500/10"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>

      {/* Paid History */}
      {paidPayments.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Recently Paid Bills
          </h2>
          <div className="financial-card p-0 divide-y divide-zinc-100 dark:divide-zinc-800 opacity-70">
            {paidPayments.slice(0, 5).map(p => (
              <div key={p.id} className="p-3.5 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 size={15} className="text-emerald-500" />
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">{p.name}</span>
                </div>
                <div className="font-bold text-zinc-600 dark:text-zinc-400">
                  {formatCurrency(p.amount)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Modal */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Schedule Upcoming Bill">
        <form onSubmit={handleAddPayment} className="space-y-4">
          <div>
            <label className="label-field">Bill Name</label>
            <input
              type="text"
              placeholder="e.g. WorldLink Wi-Fi, NTC Mobile Recharge, College Tuition"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="label-field">Amount (NPR)</label>
            <input
              type="number"
              step="0.01"
              placeholder="1500"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="input-field font-bold text-lg"
              required
            />
          </div>

          <div>
            <label className="label-field">Payment Due Date</label>
            <input
              type="date"
              value={dueDateStr}
              onChange={(e) => setDueDateStr(e.target.value)}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="label-field">Account to Pay From</label>
            <select
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className="input-field"
            >
              {accounts.map(acc => (
                <option key={acc.id} value={acc.id}>{acc.name} ({formatCurrency(acc.balance)})</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="isRecurring"
              checked={isRecurring}
              onChange={(e) => setIsRecurring(e.target.checked)}
              className="rounded"
            />
            <label htmlFor="isRecurring" className="text-xs text-zinc-600 dark:text-zinc-400">
              This is a recurring scheduled bill
            </label>
          </div>

          {isRecurring && (
            <div>
              <label className="label-field">Frequency</label>
              <select
                value={recurringFrequency}
                onChange={(e) => setRecurringFrequency(e.target.value as any)}
                className="input-field"
              >
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>
          )}

          <div className="pt-2">
            <button type="submit" className="btn-primary w-full py-2.5">
              Schedule Payment
            </button>
          </div>
        </form>
      </Modal>

      {/* Pay Confirmation Modal */}
      <Modal
        isOpen={!!payingItem}
        onClose={() => setPayingItem(null)}
        title={`Confirm Payment: ${payingItem?.name}`}
      >
        <form onSubmit={handleConfirmPaid} className="space-y-4">
          <div className="p-3 bg-zinc-100 dark:bg-zinc-800 rounded-xl text-xs text-zinc-600 dark:text-zinc-400">
            Marking this as paid will record an expense of <strong>{payingItem && formatCurrency(payingItem.amount)}</strong> and deduct it from your selected account.
          </div>

          <div>
            <label className="label-field">Select Account Deducted</label>
            <select
              value={payAccountId}
              onChange={(e) => setPayAccountId(e.target.value)}
              className="input-field"
            >
              {accounts.map(acc => (
                <option key={acc.id} value={acc.id}>{acc.name} ({formatCurrency(acc.balance)})</option>
              ))}
            </select>
          </div>

          <div className="pt-2">
            <button type="submit" className="btn-primary w-full py-2.5">
              Record as Paid
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        onConfirm={async () => {
          if (deletingId) await deleteUpcomingPayment(deletingId)
        }}
        title="Delete Bill Reminder"
        message="Are you sure you want to delete this payment reminder?"
        confirmLabel="Delete Reminder"
      />
    </div>
  )
}
