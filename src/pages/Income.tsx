import { useState, useMemo } from 'react'
import { Plus, ArrowDownLeft, Calendar, Tag, TrendingUp, Search, Trash2 } from 'lucide-react'
import { useStore } from '../store/useStore'
import { formatCurrency, formatDate, formatTime, startOfMonth, endOfMonth } from '../lib/finance'
import { CategoryIcon } from '../components/ui/CategoryIcon'
import { Modal } from '../components/ui/Modal'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { AddIncomeForm } from '../components/forms/AddIncomeForm'
import type { TransactionWithDetails } from '../types'

export default function Income() {
  const {
    transactions,
    accounts,
    categories,
    deleteTransaction,
    getFinancialSummary,
    getTransactionsWithDetails
  } = useStore()

  const summary = getFinancialSummary()
  const allTxs = getTransactionsWithDetails()

  const [isAddOpen, setIsAddOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)

  // Filter only income transactions
  const incomeTxs = useMemo(() => {
    return allTxs
      .filter(tx => tx.type === 'income')
      .filter(tx => {
        if (!search.trim()) return true
        const q = search.toLowerCase()
        return (
          tx.description.toLowerCase().includes(q) ||
          tx.account?.name.toLowerCase().includes(q) ||
          tx.category?.name.toLowerCase().includes(q)
        )
      })
  }, [allTxs, search])

  // Category breakdown for income
  const categoryBreakdown = useMemo(() => {
    const map: { [key: string]: { name: string; total: number; color: string; count: number } } = {}
    incomeTxs.forEach(tx => {
      const catName = tx.category?.name ?? 'Other Income'
      const catColor = tx.category?.color ?? '#22c55e'
      if (!map[catName]) {
        map[catName] = { name: catName, total: 0, color: catColor, count: 0 }
      }
      map[catName].total += tx.amount
      map[catName].count += 1
    })
    return Object.values(map).sort((a, b) => b.total - a.total)
  }, [incomeTxs])

  const totalAllTimeIncome = useMemo(() => {
    return incomeTxs.reduce((sum, tx) => sum + tx.amount, 0)
  }, [incomeTxs])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Income Management
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Track your allowances, freelancing, gifts, and confirmed cash inflows
          </p>
        </div>
        <button onClick={() => setIsAddOpen(true)} className="btn-primary text-xs sm:text-sm">
          <Plus size={16} />
          <span>Record Income</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="financial-card">
          <span className="text-xs text-zinc-400 uppercase font-medium">Income This Month</span>
          <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
            {formatCurrency(summary.incomeThisMonth)}
          </div>
          <div className="text-xs text-zinc-400 mt-1 flex items-center gap-1">
            <TrendingUp size={13} className="text-emerald-500" />
            <span>Confirmed into accounts</span>
          </div>
        </div>

        <div className="financial-card">
          <span className="text-xs text-zinc-400 uppercase font-medium">Total Recorded Income</span>
          <div className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-100 mt-1">
            {formatCurrency(totalAllTimeIncome)}
          </div>
          <div className="text-xs text-zinc-400 mt-1">{incomeTxs.length} confirmed transactions</div>
        </div>

        <div className="financial-card">
          <span className="text-xs text-zinc-400 uppercase font-medium">Net Savings Rate</span>
          <div className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-100 mt-1">
            {summary.incomeThisMonth > 0
              ? `${Math.max(0, Math.round((summary.actualSavings / summary.incomeThisMonth) * 100))}%`
              : '0%'}
          </div>
          <div className="text-xs text-zinc-400 mt-1">Based on this month's cash flow</div>
        </div>
      </div>

      {/* Source Breakdown Horizontal Bars */}
      {categoryBreakdown.length > 0 && (
        <div className="financial-card p-5 space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Income Sources Breakdown
          </h2>
          <div className="space-y-2.5">
            {categoryBreakdown.map(cat => {
              const pct = totalAllTimeIncome > 0 ? Math.round((cat.total / totalAllTimeIncome) * 100) : 0
              return (
                <div key={cat.name} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-zinc-800 dark:text-zinc-200">{cat.name} ({cat.count})</span>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {formatCurrency(cat.total)} <span className="text-zinc-400">({pct}%)</span>
                    </span>
                  </div>
                  <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${pct}%`, backgroundColor: cat.color }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Search & List */}
      <div className="space-y-3">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            placeholder="Search income records by source, account, notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-9"
          />
        </div>

        <div className="financial-card p-0 divide-y divide-zinc-100 dark:divide-zinc-800 overflow-hidden">
          {incomeTxs.length === 0 ? (
            <div className="p-12 text-center text-xs text-zinc-400">
              No income entries recorded yet. Tap "Record Income" to log your allowance or earnings.
            </div>
          ) : (
            incomeTxs.map(tx => (
              <div key={tx.id} className="p-3.5 flex items-center justify-between hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors">
                <div className="flex items-center gap-3">
                  <CategoryIcon
                    iconName={tx.category?.icon ?? 'Landmark'}
                    color={tx.category?.color ?? '#22c55e'}
                    size={16}
                  />
                  <div>
                    <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">{tx.description}</div>
                    <div className="text-[11px] text-zinc-400 flex items-center gap-1.5 mt-0.5">
                      <span>{tx.account?.name ?? 'Account'}</span>
                      <span>•</span>
                      <span>{formatDate(tx.date, 'short')}</span>
                      {tx.notes && <span>• {tx.notes}</span>}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-xs sm:text-sm font-bold text-emerald-600 dark:text-emerald-400">
                      +{formatCurrency(tx.amount)}
                    </div>
                  </div>
                  <button
                    onClick={() => setDeletingId(tx.id)}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-red-500 hover:bg-red-500/10"
                    title="Delete entry"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add Modal */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Record Confirmed Income">
        <AddIncomeForm onSuccess={() => setIsAddOpen(false)} />
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        onConfirm={async () => {
          if (deletingId) await deleteTransaction(deletingId)
        }}
        title="Delete Income Record"
        message="Deleting this income record will deduct the amount from your account balance."
        confirmLabel="Delete Income"
      />
    </div>
  )
}
