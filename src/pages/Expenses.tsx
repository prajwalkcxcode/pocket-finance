import { useState, useMemo } from 'react'
import { Plus, ArrowUpRight, Search, Trash2, PieChart, ShieldAlert } from 'lucide-react'
import { useStore } from '../store/useStore'
import { formatCurrency, formatDate, formatTime, startOfMonth, endOfMonth } from '../lib/finance'
import { CategoryIcon } from '../components/ui/CategoryIcon'
import { Modal } from '../components/ui/Modal'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { AddExpenseForm } from '../components/forms/AddExpenseForm'

export default function Expenses() {
  const {
    categories,
    deleteTransaction,
    getFinancialSummary,
    getTransactionsWithDetails
  } = useStore()

  const summary = getFinancialSummary()
  const allTxs = getTransactionsWithDetails()

  const [isAddOpen, setIsAddOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [filterEssential, setFilterEssential] = useState<'all' | 'essential' | 'non-essential'>('all')
  const [deletingId, setDeletingId] = useState<string | null>(null)

  // Filter only expense transactions
  const expenseTxs = useMemo(() => {
    return allTxs
      .filter(tx => tx.type === 'expense')
      .filter(tx => {
        if (filterEssential === 'essential' && !tx.isEssential) return false
        if (filterEssential === 'non-essential' && tx.isEssential) return false

        if (!search.trim()) return true
        const q = search.toLowerCase()
        return (
          tx.description.toLowerCase().includes(q) ||
          tx.account?.name.toLowerCase().includes(q) ||
          tx.category?.name.toLowerCase().includes(q)
        )
      })
  }, [allTxs, search, filterEssential])

  // Category breakdown for expenses
  const categoryBreakdown = useMemo(() => {
    const map: { [key: string]: { name: string; total: number; color: string; count: number } } = {}
    expenseTxs.forEach(tx => {
      const catName = tx.category?.name ?? 'Other Expenses'
      const catColor = tx.category?.color ?? '#ef4444'
      if (!map[catName]) {
        map[catName] = { name: catName, total: 0, color: catColor, count: 0 }
      }
      map[catName].total += tx.amount
      map[catName].count += 1
    })
    return Object.values(map).sort((a, b) => b.total - a.total)
  }, [expenseTxs])

  const totalFilteredExpense = useMemo(() => {
    return expenseTxs.reduce((sum, tx) => sum + tx.amount, 0)
  }, [expenseTxs])

  const essentialStats = useMemo(() => {
    let essential = 0
    let nonEssential = 0
    allTxs.filter(t => t.type === 'expense').forEach(tx => {
      if (tx.isEssential) essential += tx.amount
      else nonEssential += tx.amount
    })
    return { essential, nonEssential }
  }, [allTxs])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Expense Management
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Log and analyze every rupee spent, essential needs vs discretionary desires
          </p>
        </div>
        <button onClick={() => setIsAddOpen(true)} className="btn-primary text-xs sm:text-sm">
          <Plus size={16} />
          <span>Add Expense</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="financial-card">
          <span className="text-xs text-zinc-400 uppercase font-medium">Expenses This Month</span>
          <div className="text-2xl font-extrabold text-red-600 dark:text-red-400 mt-1">
            {formatCurrency(summary.expensesThisMonth)}
          </div>
          <div className="text-xs text-zinc-400 mt-1">Spent across all accounts</div>
        </div>

        <div className="financial-card">
          <span className="text-xs text-zinc-400 uppercase font-medium">Essential Needs</span>
          <div className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-100 mt-1">
            {formatCurrency(essentialStats.essential)}
          </div>
          <div className="text-xs text-zinc-400 mt-1">Food, commute, rent, health</div>
        </div>

        <div className="financial-card">
          <span className="text-xs text-zinc-400 uppercase font-medium">Non-Essential Spending</span>
          <div className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 mt-1">
            {formatCurrency(essentialStats.nonEssential)}
          </div>
          <div className="text-xs text-zinc-400 mt-1">Discretionary & entertainment</div>
        </div>
      </div>

      {/* Category Breakdown Horizontal Bars */}
      {categoryBreakdown.length > 0 && (
        <div className="financial-card p-5 space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Spending by Category
          </h2>
          <div className="space-y-2.5">
            {categoryBreakdown.slice(0, 6).map(cat => {
              const pct = totalFilteredExpense > 0 ? Math.round((cat.total / totalFilteredExpense) * 100) : 0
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

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            placeholder="Search expenses..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-9"
          />
        </div>

        <div className="flex gap-2">
          {(['all', 'essential', 'non-essential'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilterEssential(f)}
              className={`px-3 py-2 rounded-xl text-xs font-medium capitalize transition-colors ${
                filterEssential === f
                  ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
              }`}
            >
              {f.replace('-', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Expense List */}
      <div className="financial-card p-0 divide-y divide-zinc-100 dark:divide-zinc-800 overflow-hidden">
        {expenseTxs.length === 0 ? (
          <div className="p-12 text-center text-xs text-zinc-400">
            No expenses recorded yet. Tap "Add Expense" to track a purchase.
          </div>
        ) : (
          expenseTxs.map(tx => (
            <div key={tx.id} className="p-3.5 flex items-center justify-between hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors">
              <div className="flex items-center gap-3">
                <CategoryIcon
                  iconName={tx.category?.icon ?? 'Utensils'}
                  color={tx.category?.color ?? '#ef4444'}
                  size={16}
                />
                <div>
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                    <span>{tx.description}</span>
                    {tx.isEssential ? (
                      <span className="text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-1.5 py-0.2 rounded font-normal">
                        Essential
                      </span>
                    ) : (
                      <span className="text-[10px] bg-zinc-100 dark:bg-zinc-800 text-zinc-400 px-1.5 py-0.2 rounded font-normal">
                        Discretionary
                      </span>
                    )}
                  </div>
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
                  <div className="text-xs sm:text-sm font-bold text-red-600 dark:text-red-400">
                    -{formatCurrency(tx.amount)}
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

      {/* Add Modal */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Add Expense">
        <AddExpenseForm onSuccess={() => setIsAddOpen(false)} />
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        onConfirm={async () => {
          if (deletingId) await deleteTransaction(deletingId)
        }}
        title="Delete Expense Record"
        message="Deleting this expense record will credit the amount back to your account balance."
        confirmLabel="Delete Expense"
      />
    </div>
  )
}
