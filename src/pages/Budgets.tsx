import { useState, useMemo } from 'react'
import {
  Plus, Edit2, Trash2, PieChart, AlertTriangle,
  CheckCircle2, Clock, Calendar, ArrowRight
} from 'lucide-react'
import { useStore } from '../store/useStore'
import {
  formatCurrency, toPaisa, toNPR, budgetProgressColor,
  startOfDay, endOfDay, startOfWeek, startOfMonth, endOfMonth
} from '../lib/finance'
import { Modal } from '../components/ui/Modal'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import type { Budget, BudgetPeriod } from '../types'

export function Budgets() {
  const {
    budgets,
    categories,
    transactions,
    addBudget,
    updateBudget,
    deleteBudget,
    getFinancialSummary
  } = useStore()

  const [isAddOpen, setIsAddOpen] = useState(false)
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  // Form states
  const [name, setName] = useState('')
  const [period, setPeriod] = useState<BudgetPeriod>('monthly')
  const [amount, setAmount] = useState('')
  const [selectedCatIds, setSelectedCatIds] = useState<string[]>([])

  // Calculate actual spending for each budget
  const budgetStats = useMemo(() => {
    const now = Date.now()
    const monthStart = startOfMonth()
    const monthEnd = endOfMonth()
    const weekStart = startOfWeek()
    const dayStart = startOfDay()

    return budgets.map(b => {
      let start = monthStart
      let end = monthEnd
      if (b.period === 'daily') {
        start = dayStart
        end = endOfDay()
      } else if (b.period === 'weekly') {
        start = weekStart
        end = weekStart + 7 * 24 * 60 * 60 * 1000 - 1
      } else if (b.period === 'custom' && b.endDate) {
        start = b.startDate
        end = b.endDate
      }

      const spent = transactions
        .filter(t => t.type === 'expense' && t.date >= start && t.date <= end)
        .filter(t => {
          if (b.categoryIds.length === 0) return true
          return t.categoryId && b.categoryIds.includes(t.categoryId)
        })
        .reduce((sum, t) => sum + t.amount, 0)

      const pct = b.amount > 0 ? Math.round((spent / b.amount) * 100) : 0
      const remaining = Math.max(0, b.amount - spent)

      return {
        ...b,
        spent,
        remaining,
        pct,
        isOver: spent > b.amount
      }
    })
  }, [budgets, transactions])

  function openAddModal() {
    setName('')
    setPeriod('monthly')
    setAmount('')
    setSelectedCatIds([])
    setIsAddOpen(true)
  }

  function openEditModal(b: Budget) {
    setEditingBudget(b)
    setName(b.name)
    setPeriod(b.period)
    setAmount(toNPR(b.amount).toString())
    setSelectedCatIds(b.categoryIds)
  }

  async function handleSaveBudget(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return

    const amountPaisa = toPaisa(parseFloat(amount) || 0)

    if (editingBudget) {
      await updateBudget(editingBudget.id, {
        name: name.trim(),
        period,
        amount: amountPaisa,
        categoryIds: selectedCatIds
      })
      setEditingBudget(null)
    } else {
      await addBudget({
        name: name.trim(),
        period,
        amount: amountPaisa,
        categoryIds: selectedCatIds,
        startDate: Date.now(),
        warnAt50: true,
        warnAt75: true,
        warnAt90: true,
        isActive: true
      })
      setIsAddOpen(false)
    }
  }

  function toggleCategory(id: string) {
    if (selectedCatIds.includes(id)) {
      setSelectedCatIds(selectedCatIds.filter(c => c !== id))
    } else {
      setSelectedCatIds([...selectedCatIds, id])
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Budgets & Expense Caps
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Set strict spending guardrails per category, week, or month
          </p>
        </div>
        <button onClick={openAddModal} className="btn-primary text-xs sm:text-sm">
          <Plus size={16} />
          <span>Create Budget</span>
        </button>
      </div>

      {/* Budgets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {budgetStats.length === 0 ? (
          <div className="col-span-full financial-card py-16 text-center">
            <PieChart size={32} className="mx-auto text-zinc-400 mb-2" />
            <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">No Budgets Set</h3>
            <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">
              Create a monthly food budget, weekly hangout cap, or custom allowance limit.
            </p>
          </div>
        ) : (
          budgetStats.map(b => (
            <div key={b.id} className="financial-card p-5 space-y-4 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">{b.name}</h3>
                    <span className="text-[11px] text-zinc-400 capitalize">{b.period} Budget</span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEditModal(b)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      onClick={() => setDeletingId(b.id)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-red-500 hover:bg-red-500/10"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex items-baseline justify-between">
                  <span className={`text-2xl font-black ${b.isOver ? 'text-red-500' : 'text-zinc-900 dark:text-zinc-50'}`}>
                    {formatCurrency(b.spent)}
                  </span>
                  <span className="text-xs text-zinc-400">
                    of {formatCurrency(b.amount)}
                  </span>
                </div>

                {/* Progress */}
                <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden mt-2">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      b.pct >= 100 ? 'bg-red-500' :
                      b.pct >= 75 ? 'bg-amber-500' :
                      'bg-emerald-500'
                    }`}
                    style={{ width: `${Math.min(100, b.pct)}%` }}
                  />
                </div>

                <div className="flex justify-between items-center text-[11px] text-zinc-400 mt-1.5">
                  <span>{b.pct}% consumed</span>
                  <span>{b.isOver ? 'Limit exceeded' : `${formatCurrency(b.remaining)} remaining`}</span>
                </div>
              </div>

              {b.categoryIds.length > 0 && (
                <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 flex flex-wrap gap-1">
                  {b.categoryIds.map(cid => {
                    const cat = categories.find(c => c.id === cid)
                    return (
                      <span key={cid} className="text-[10px] bg-zinc-100 dark:bg-zinc-800 text-zinc-500 px-1.5 py-0.2 rounded">
                        {cat?.name ?? 'Category'}
                      </span>
                    )
                  })}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Add / Edit Budget Modal */}
      <Modal
        isOpen={isAddOpen || !!editingBudget}
        onClose={() => { setIsAddOpen(false); setEditingBudget(null) }}
        title={editingBudget ? 'Edit Budget' : 'Create New Budget'}
      >
        <form onSubmit={handleSaveBudget} className="space-y-4">
          <div>
            <label className="label-field">Budget Title</label>
            <input
              type="text"
              placeholder="e.g. Monthly Grocery, Weekly Snacks, Transport"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="label-field">Period</label>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value as BudgetPeriod)}
              className="input-field"
            >
              <option value="monthly">Monthly</option>
              <option value="weekly">Weekly</option>
              <option value="daily">Daily</option>
            </select>
          </div>

          <div>
            <label className="label-field">Max Spending Cap (NPR)</label>
            <input
              type="number"
              step="0.01"
              placeholder="5000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="input-field text-lg font-bold"
              required
            />
          </div>

          <div>
            <label className="label-field">Target Categories (Leave empty for all expenses)</label>
            <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto p-2 border border-zinc-200 dark:border-zinc-700 rounded-xl">
              {categories.filter(c => c.type === 'expense').map(cat => {
                const isSelected = selectedCatIds.includes(cat.id)
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => toggleCategory(cat.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                      isSelected
                        ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-900'
                        : 'bg-zinc-50 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700'
                    }`}
                  >
                    {cat.name}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="pt-2">
            <button type="submit" className="btn-primary w-full py-2.5">
              {editingBudget ? 'Save Changes' : 'Activate Budget'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        onConfirm={async () => {
          if (deletingId) await deleteBudget(deletingId)
        }}
        title="Delete Budget"
        message="Are you sure you want to delete this budget limit? Historical expenses will remain intact."
        confirmLabel="Delete Budget"
      />
    </div>
  )
}

export default Budgets
