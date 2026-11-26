import { useState, useMemo } from 'react'
import { HandCoins, Plus, ArrowUpRight, ArrowDownLeft, CheckCircle2, AlertCircle, Clock, Trash2 } from 'lucide-react'
import { useStore } from '../store/useStore'
import { formatCurrency, formatDate, toPaisa, toNPR, daysUntil } from '../lib/finance'
import { Modal } from '../components/ui/Modal'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import type { Debt, DebtType } from '../types'

export default function Debts() {
  const {
    debts,
    accounts,
    addDebt,
    settleDebt,
    deleteDebt,
    getFinancialSummary
  } = useStore()

  const summary = getFinancialSummary()

  const [activeTab, setActiveTab] = useState<DebtType>('borrowed')
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [settlingDebt, setSettlingDebt] = useState<Debt | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  // Add Debt Form
  const [personName, setPersonName] = useState('')
  const [debtType, setDebtType] = useState<DebtType>('borrowed')
  const [amount, setAmount] = useState('')
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? '')
  const [expectedDateStr, setExpectedDateStr] = useState('')
  const [reason, setReason] = useState('')

  // Settle / Payment Form
  const [settleAmount, setSettleAmount] = useState('')
  const [settleAccountId, setSettleAccountId] = useState(accounts[0]?.id ?? '')

  async function handleAddDebt(e: React.FormEvent) {
    e.preventDefault()
    if (!personName.trim()) return

    const amountPaisa = toPaisa(parseFloat(amount) || 0)
    const expectedMs = expectedDateStr ? new Date(expectedDateStr).getTime() : undefined

    await addDebt({
      type: debtType,
      personName: personName.trim(),
      totalAmount: amountPaisa,
      amountSettled: 0,
      accountId,
      dateBorrowed: Date.now(),
      expectedReturnDate: expectedMs,
      reason: reason.trim() || undefined,
      isSettled: false
    })

    setPersonName('')
    setAmount('')
    setExpectedDateStr('')
    setReason('')
    setIsAddOpen(false)
  }

  async function handleSettleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!settlingDebt) return

    const amountPaisa = toPaisa(parseFloat(settleAmount) || 0)
    if (amountPaisa <= 0) return

    await settleDebt(settlingDebt.id, amountPaisa, settleAccountId, Date.now())
    setSettlingDebt(null)
    setSettleAmount('')
  }

  const filteredDebts = debts.filter(d => d.type === activeTab)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Borrowed & Lent Money
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Strict double-entry debt ledger with partial repayments and automatic account adjustments
          </p>
        </div>
        <button onClick={() => { setDebtType(activeTab); setIsAddOpen(true) }} className="btn-primary text-xs sm:text-sm">
          <Plus size={16} />
          <span>Record New Debt</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="financial-card">
          <span className="text-[11px] text-zinc-400 uppercase font-medium">You Owe (Debt)</span>
          <div className="text-xl font-bold text-red-600 dark:text-red-400 mt-1">
            {formatCurrency(summary.totalBorrowedRemaining)}
          </div>
          <div className="text-[10px] text-zinc-400 mt-0.5">Original: {formatCurrency(summary.totalBorrowed)}</div>
        </div>

        <div className="financial-card">
          <span className="text-[11px] text-zinc-400 uppercase font-medium">Owed to You (Receivable)</span>
          <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
            {formatCurrency(summary.totalLentRemaining)}
          </div>
          <div className="text-[10px] text-zinc-400 mt-0.5">Original: {formatCurrency(summary.totalLent)}</div>
        </div>

        <div className="financial-card">
          <span className="text-[11px] text-zinc-400 uppercase font-medium">Total Repaid By You</span>
          <div className="text-xl font-bold text-zinc-900 dark:text-zinc-100 mt-1">
            {formatCurrency(summary.totalBorrowed - summary.totalBorrowedRemaining)}
          </div>
          <div className="text-[10px] text-zinc-400 mt-0.5">Cleared obligations</div>
        </div>

        <div className="financial-card">
          <span className="text-[11px] text-zinc-400 uppercase font-medium">Collected From Others</span>
          <div className="text-xl font-bold text-zinc-900 dark:text-zinc-100 mt-1">
            {formatCurrency(summary.totalLent - summary.totalLentRemaining)}
          </div>
          <div className="text-[10px] text-zinc-400 mt-0.5">Recovered funds</div>
        </div>
      </div>

      {/* Segmented Tab Switcher */}
      <div className="flex border-b border-zinc-200 dark:border-zinc-800 gap-6 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('borrowed')}
          className={`pb-3 flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'borrowed'
              ? 'border-zinc-900 text-zinc-900 dark:border-white dark:text-white'
              : 'border-transparent text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200'
          }`}
        >
          <ArrowDownLeft size={16} className="text-red-500" />
          <span>I Borrowed (I Owe) ({debts.filter(d => d.type === 'borrowed').length})</span>
        </button>

        <button
          onClick={() => setActiveTab('lent')}
          className={`pb-3 flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'lent'
              ? 'border-zinc-900 text-zinc-900 dark:border-white dark:text-white'
              : 'border-transparent text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200'
          }`}
        >
          <ArrowUpRight size={16} className="text-emerald-500" />
          <span>I Lent (They Owe Me) ({debts.filter(d => d.type === 'lent').length})</span>
        </button>
      </div>

      {/* Debts List */}
      <div className="space-y-3">
        {filteredDebts.length === 0 ? (
          <div className="financial-card py-16 text-center">
            <HandCoins size={32} className="mx-auto text-zinc-400 mb-2" />
            <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              No {activeTab === 'borrowed' ? 'borrowed records' : 'lent records'}
            </h3>
            <p className="text-xs text-zinc-500 mt-1">
              Tap "Record New Debt" to track money borrowed from or lent to friends.
            </p>
          </div>
        ) : (
          filteredDebts.map(debt => {
            const remaining = Math.max(0, debt.totalAmount - debt.amountSettled)
            const isOverdue = !debt.isSettled && debt.expectedReturnDate && debt.expectedReturnDate < Date.now()
            const isSettled = debt.isSettled || remaining === 0

            return (
              <div key={debt.id} className="financial-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center font-bold text-sm text-zinc-700 dark:text-zinc-300 shrink-0">
                    {debt.personName.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">{debt.personName}</h3>
                      {isSettled ? (
                        <span className="text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full font-medium">
                          Settled
                        </span>
                      ) : isOverdue ? (
                        <span className="text-[10px] bg-red-500/10 text-red-600 dark:text-red-400 px-2 py-0.5 rounded-full font-medium">
                          Overdue
                        </span>
                      ) : (
                        <span className="text-[10px] bg-zinc-100 dark:bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded-full font-medium">
                          Active
                        </span>
                      )}
                    </div>

                    <div className="text-xs text-zinc-400 mt-1 flex flex-wrap items-center gap-2">
                      <span>Logged: {formatDate(debt.dateBorrowed, 'short')}</span>
                      {debt.expectedReturnDate && (
                        <span>• Due: {formatDate(debt.expectedReturnDate, 'short')}</span>
                      )}
                      {debt.reason && <span>• "{debt.reason}"</span>}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-5">
                  <div className="text-right">
                    <div className={`text-base font-extrabold ${debt.type === 'borrowed' ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                      {formatCurrency(remaining)}
                    </div>
                    <div className="text-[10px] text-zinc-400">
                      Settled: {formatCurrency(debt.amountSettled)} / {formatCurrency(debt.totalAmount)}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {!isSettled && (
                      <button
                        onClick={() => {
                          setSettlingDebt(debt)
                          setSettleAccountId(debt.accountId || accounts[0]?.id || '')
                          setSettleAmount(toNPR(remaining).toString())
                        }}
                        className="btn-primary text-xs py-1.5 px-3"
                      >
                        {debt.type === 'borrowed' ? 'Make Repayment' : 'Record Collection'}
                      </button>
                    )}
                    <button
                      onClick={() => setDeletingId(debt.id)}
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

      {/* Add Debt Modal */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Record Debt Transaction">
        <form onSubmit={handleAddDebt} className="space-y-4">
          <div>
            <label className="label-field">Transaction Type</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDebtType('borrowed')}
                className={`py-2 text-xs font-semibold rounded-xl border transition-all ${
                  debtType === 'borrowed'
                    ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-900'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 border-transparent'
                }`}
              >
                I Borrowed Money
              </button>
              <button
                type="button"
                onClick={() => setDebtType('lent')}
                className={`py-2 text-xs font-semibold rounded-xl border transition-all ${
                  debtType === 'lent'
                    ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-900'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 border-transparent'
                }`}
              >
                I Lent Money
              </button>
            </div>
          </div>

          <div>
            <label className="label-field">Person Name</label>
            <input
              type="text"
              placeholder="e.g. Ramesh, Aakash, Sister"
              value={personName}
              onChange={(e) => setPersonName(e.target.value)}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="label-field">Amount (NPR)</label>
            <input
              type="number"
              step="0.01"
              placeholder="2000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="input-field font-bold text-lg"
              required
            />
          </div>

          <div>
            <label className="label-field">
              {debtType === 'borrowed' ? 'Deposited Into Account' : 'Deducted From Account'}
            </label>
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

          <div>
            <label className="label-field">Expected Return / Repayment Date</label>
            <input
              type="date"
              value={expectedDateStr}
              onChange={(e) => setExpectedDateStr(e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label className="label-field">Reason / Purpose</label>
            <input
              type="text"
              placeholder="e.g. Lunch split, emergency loan, hostel fees"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="input-field"
            />
          </div>

          <div className="pt-2">
            <button type="submit" className="btn-primary w-full py-2.5">
              Save Debt Record
            </button>
          </div>
        </form>
      </Modal>

      {/* Settle Debt Modal */}
      <Modal
        isOpen={!!settlingDebt}
        onClose={() => setSettlingDebt(null)}
        title={settlingDebt?.type === 'borrowed' ? 'Make Loan Repayment' : 'Collect Loan Payment'}
      >
        <form onSubmit={handleSettleSubmit} className="space-y-4">
          <div className="p-3 bg-zinc-100 dark:bg-zinc-800 rounded-xl text-xs text-zinc-600 dark:text-zinc-400">
            {settlingDebt?.type === 'borrowed'
              ? `Repaying ${settlingDebt?.personName}. This will deduct the amount from your selected account and lower your debt.`
              : `Collecting from ${settlingDebt?.personName}. This will credit your account and reduce their outstanding balance.`}
          </div>

          <div>
            <label className="label-field">Settlement Amount (NPR)</label>
            <input
              type="number"
              step="0.01"
              value={settleAmount}
              onChange={(e) => setSettleAmount(e.target.value)}
              className="input-field text-lg font-bold"
              required
            />
          </div>

          <div>
            <label className="label-field">Account to Use</label>
            <select
              value={settleAccountId}
              onChange={(e) => setSettleAccountId(e.target.value)}
              className="input-field"
            >
              {accounts.map(acc => (
                <option key={acc.id} value={acc.id}>{acc.name} ({formatCurrency(acc.balance)})</option>
              ))}
            </select>
          </div>

          <div className="pt-2">
            <button type="submit" className="btn-primary w-full py-2.5">
              Confirm Transaction
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        onConfirm={async () => {
          if (deletingId) await deleteDebt(deletingId)
        }}
        title="Delete Debt Record"
        message="Are you sure you want to delete this debt record? Account balances will remain unchanged."
        confirmLabel="Delete Debt"
      />
    </div>
  )
}
