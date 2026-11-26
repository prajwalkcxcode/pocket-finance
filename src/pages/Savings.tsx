import { useState } from 'react'
import { Target, Plus, PiggyBank, Sparkles, TrendingUp, CheckCircle2, Trash2 } from 'lucide-react'
import { useStore } from '../store/useStore'
import { formatCurrency, toPaisa, toNPR, daysUntil, budgetProgressColor } from '../lib/finance'
import { Modal } from '../components/ui/Modal'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import type { SavingsGoal } from '../types'

const PRESET_ICONS = ['Target', 'PiggyBank', 'Sparkles', 'Shield', 'Laptop', 'Smartphone']

export default function Savings() {
  const {
    savingsGoals,
    accounts,
    addSavingsGoal,
    contributeToGoal,
    deleteSavingsGoal,
    getFinancialSummary
  } = useStore()

  const summary = getFinancialSummary()

  const [isAddOpen, setIsAddOpen] = useState(false)
  const [contributingGoal, setContributingGoal] = useState<SavingsGoal | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  // Form states
  const [name, setName] = useState('')
  const [targetAmount, setTargetAmount] = useState('')
  const [initialSaved, setInitialSaved] = useState('0')
  const [targetDateStr, setTargetDateStr] = useState('')
  const [icon, setIcon] = useState('Target')
  const [color, setColor] = useState('#22c55e')

  // Contribution Form
  const [contribAmount, setContribAmount] = useState('')
  const [contribAccountId, setContribAccountId] = useState(accounts[0]?.id ?? '')

  async function handleAddGoal(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return

    const targetPaisa = toPaisa(parseFloat(targetAmount) || 0)
    const initialSavedPaisa = toPaisa(parseFloat(initialSaved) || 0)
    const targetMs = targetDateStr ? new Date(targetDateStr).getTime() : undefined

    await addSavingsGoal({
      name: name.trim(),
      targetAmount: targetPaisa,
      savedAmount: initialSavedPaisa,
      targetDate: targetMs,
      status: initialSavedPaisa >= targetPaisa ? 'completed' : 'active',
      icon,
      color
    })

    setName('')
    setTargetAmount('')
    setInitialSaved('0')
    setTargetDateStr('')
    setIsAddOpen(false)
  }

  async function handleContribute(e: React.FormEvent) {
    e.preventDefault()
    if (!contributingGoal) return

    const amountPaisa = toPaisa(parseFloat(contribAmount) || 0)
    if (amountPaisa <= 0) return

    await contributeToGoal(contributingGoal.id, amountPaisa, contribAccountId)
    setContributingGoal(null)
    setContribAmount('')
  }

  const totalSaved = savingsGoals.reduce((sum, g) => sum + g.savedAmount, 0)
  const totalTarget = savingsGoals.reduce((sum, g) => sum + g.targetAmount, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Savings Goals
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Lock away funds for long-term purchases, emergency funds, and future security
          </p>
        </div>
        <button onClick={() => setIsAddOpen(true)} className="btn-primary text-xs sm:text-sm">
          <Plus size={16} />
          <span>New Savings Goal</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="financial-card">
          <span className="text-xs text-zinc-400 uppercase font-medium">Total Saved Across Goals</span>
          <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
            {formatCurrency(totalSaved)}
          </div>
          <div className="text-xs text-zinc-400 mt-1">{savingsGoals.length} goals tracking</div>
        </div>

        <div className="financial-card">
          <span className="text-xs text-zinc-400 uppercase font-medium">Overall Progress</span>
          <div className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-100 mt-1">
            {totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0}%
          </div>
          <div className="text-xs text-zinc-400 mt-1">Target: {formatCurrency(totalTarget)}</div>
        </div>

        <div className="financial-card">
          <span className="text-xs text-zinc-400 uppercase font-medium">Completed Goals</span>
          <div className="text-2xl font-extrabold text-blue-600 dark:text-blue-400 mt-1">
            {savingsGoals.filter(g => g.status === 'completed').length} / {savingsGoals.length}
          </div>
          <div className="text-xs text-zinc-400 mt-1">Milestones accomplished</div>
        </div>
      </div>

      {/* Goals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {savingsGoals.length === 0 ? (
          <div className="col-span-full financial-card py-16 text-center">
            <PiggyBank size={32} className="mx-auto text-zinc-400 mb-2" />
            <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">No Savings Goals Yet</h3>
            <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">
              Create a goal for an Emergency Fund, new phone, laptop, or festival budget.
            </p>
          </div>
        ) : (
          savingsGoals.map(goal => {
            const pct = goal.targetAmount > 0 ? Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100)) : 0
            const isDone = goal.status === 'completed' || pct >= 100
            const daysLeft = goal.targetDate ? daysUntil(goal.targetDate) : null
            const remainingPaisa = Math.max(0, goal.targetAmount - goal.savedAmount)
            const weeklyPaisa = daysLeft && daysLeft > 0 ? Math.ceil(remainingPaisa / (daysLeft / 7)) : null

            return (
              <div key={goal.id} className="financial-card flex flex-col justify-between p-5 space-y-4">
                <div>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-2xl flex items-center justify-center text-white"
                        style={{ backgroundColor: goal.color }}
                      >
                        <Target size={18} />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                          <span>{goal.name}</span>
                          {isDone && <CheckCircle2 size={14} className="text-emerald-500" />}
                        </h3>
                        <div className="text-[11px] text-zinc-400">
                          {goal.targetDate ? `Due in ${daysLeft} days` : 'No set deadline'}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => setDeletingId(goal.id)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-red-500 hover:bg-red-500/10"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  {/* Numbers */}
                  <div className="mt-4 flex items-baseline justify-between">
                    <span className="text-2xl font-black text-zinc-900 dark:text-zinc-50">
                      {formatCurrency(goal.savedAmount)}
                    </span>
                    <span className="text-xs text-zinc-400">
                      of {formatCurrency(goal.targetAmount)}
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden mt-2">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${pct}%`, backgroundColor: goal.color }}
                    />
                  </div>

                  <div className="flex justify-between items-center text-[11px] text-zinc-400 mt-1.5">
                    <span>{pct}% funded</span>
                    {weeklyPaisa && !isDone && (
                      <span>Save <strong>{formatCurrency(weeklyPaisa)}</strong>/week</span>
                    )}
                  </div>
                </div>

                {!isDone && (
                  <button
                    onClick={() => {
                      setContributingGoal(goal)
                      setContribAccountId(accounts[0]?.id ?? '')
                    }}
                    className="btn-primary w-full text-xs py-2"
                  >
                    Contribute Funds
                  </button>
                )}
              </div>
            )
          })
        )}
      </div>

      {/* Create Modal */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Create Savings Goal">
        <form onSubmit={handleAddGoal} className="space-y-4">
          <div>
            <label className="label-field">Goal Name</label>
            <input
              type="text"
              placeholder="e.g. New Laptop, Emergency Reserve, Travel"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="label-field">Target Amount (NPR)</label>
            <input
              type="number"
              placeholder="50000"
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="label-field">Initial Seed Balance (NPR)</label>
            <input
              type="number"
              placeholder="0"
              value={initialSaved}
              onChange={(e) => setInitialSaved(e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label className="label-field">Target Deadline (Optional)</label>
            <input
              type="date"
              value={targetDateStr}
              onChange={(e) => setTargetDateStr(e.target.value)}
              className="input-field"
            />
          </div>

          <div className="pt-2">
            <button type="submit" className="btn-primary w-full py-2.5">
              Launch Goal
            </button>
          </div>
        </form>
      </Modal>

      {/* Contribute Modal */}
      <Modal
        isOpen={!!contributingGoal}
        onClose={() => setContributingGoal(null)}
        title={`Contribute to ${contributingGoal?.name}`}
      >
        <form onSubmit={handleContribute} className="space-y-4">
          <div>
            <label className="label-field">Amount to Save (NPR)</label>
            <input
              type="number"
              step="0.01"
              placeholder="1000"
              value={contribAmount}
              onChange={(e) => setContribAmount(e.target.value)}
              className="input-field text-lg font-bold"
              required
            />
          </div>

          <div>
            <label className="label-field">Deduct From Account</label>
            <select
              value={contribAccountId}
              onChange={(e) => setContribAccountId(e.target.value)}
              className="input-field"
            >
              {accounts.map(acc => (
                <option key={acc.id} value={acc.id}>
                  {acc.name} ({formatCurrency(acc.balance)})
                </option>
              ))}
            </select>
          </div>

          <div className="pt-2">
            <button type="submit" className="btn-primary w-full py-2.5">
              Confirm Contribution
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        onConfirm={async () => {
          if (deletingId) await deleteSavingsGoal(deletingId)
        }}
        title="Delete Savings Goal"
        message="Are you sure you want to delete this savings goal? Stored balances in your accounts will remain unaffected."
        confirmLabel="Delete Goal"
      />
    </div>
  )
}
