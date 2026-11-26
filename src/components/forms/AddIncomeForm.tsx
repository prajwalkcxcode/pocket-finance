import { useState, useEffect } from 'react'
import { useStore } from '../../store/useStore'
import { toPaisa, formatCurrency } from '../../lib/finance'

interface AddIncomeFormProps {
  onSuccess?: () => void
}

// Map friendly source labels to known category IDs (seeded in DB)
const INCOME_SOURCES = [
  { label: 'Allowance', categoryKey: 'allowance' },
  { label: 'Weekly Allowance', categoryKey: 'allowance' },
  { label: 'Monthly Allowance', categoryKey: 'allowance' },
  { label: 'Freelancing', categoryKey: 'freelancing' },
  { label: 'Gift', categoryKey: 'gift_income' },
  { label: 'Other Income', categoryKey: 'other_income' },
]

export function AddIncomeForm({ onSuccess }: AddIncomeFormProps) {
  const { accounts, categories, addIncome } = useStore()

  const incomeCategories = categories.filter(c => c.type === 'income' || c.type === 'both').filter(c => !c.isArchived)
  const activeAccounts = accounts

  const defaultAccount = accounts.find(a => a.isDefault) ?? accounts[0]
  const defaultCategory = incomeCategories[0]

  const [amount, setAmount] = useState('')
  const [categoryId, setCategoryId] = useState(defaultCategory?.id ?? '')
  const [accountId, setAccountId] = useState(defaultAccount?.id ?? '')
  const [description, setDescription] = useState('')
  const [notes, setNotes] = useState('')
  const [dateStr, setDateStr] = useState(() => {
    const now = new Date()
    return now.toISOString().slice(0, 16)
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!categoryId && defaultCategory) setCategoryId(defaultCategory.id)
    if (!accountId && defaultAccount) setAccountId(defaultAccount.id)
  }, [categories, accounts])

  // When a source is selected via quick-select, pre-fill category and description
  function handleSourceSelect(source: typeof INCOME_SOURCES[0]) {
    const matched = incomeCategories.find(c =>
      c.id === source.categoryKey || c.name.toLowerCase().includes(source.categoryKey.replace('_', ' '))
    )
    if (matched) setCategoryId(matched.id)
    setDescription(source.label)
  }

  function validate(): boolean {
    const errs: Record<string, string> = {}
    const parsedAmount = parseFloat(amount)
    if (!amount || isNaN(parsedAmount) || parsedAmount <= 0) {
      errs.amount = 'Enter a valid amount greater than 0'
    }
    if (!categoryId) errs.category = 'Please select a category'
    if (!accountId) errs.account = 'Please select an account'
    if (!description.trim()) errs.description = 'Description is required'
    if (!dateStr) errs.date = 'Please select a date'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return
    setIsSubmitting(true)
    try {
      const amountPaisa = toPaisa(parseFloat(amount))
      const date = new Date(dateStr).getTime()
      await addIncome(amountPaisa, categoryId, accountId, date, description.trim(), notes.trim() || undefined)
      onSuccess?.()
    } catch (err) {
      setErrors({ submit: 'Failed to save income. Please try again.' })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Quick source buttons */}
      <div>
        <label className="label-field">Quick Source</label>
        <div className="flex flex-wrap gap-2 mt-1">
          {INCOME_SOURCES.map(src => (
            <button
              key={src.label}
              type="button"
              onClick={() => handleSourceSelect(src)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                description === src.label
                  ? 'bg-green-500 border-green-500 text-white'
                  : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:border-zinc-400 dark:hover:border-zinc-500'
              }`}
            >
              {src.label}
            </button>
          ))}
        </div>
      </div>

      {/* Amount */}
      <div>
        <label className="label-field">Amount</label>
        <div className={`flex rounded-xl border overflow-hidden focus-within:ring-2 focus-within:ring-offset-0 focus-within:ring-zinc-900 dark:focus-within:ring-zinc-400 ${errors.amount ? 'border-red-400 dark:border-red-500' : 'border-zinc-200 dark:border-zinc-700'}`}>
          <span className="flex items-center px-3.5 bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 text-xs font-semibold tracking-wider border-r border-zinc-200 dark:border-zinc-700 select-none shrink-0">
            NPR
          </span>
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            className="flex-1 px-3 py-2.5 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 text-sm placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none font-medium"
            placeholder="0.00"
            inputMode="decimal"
          />
        </div>
        {errors.amount && <p className="mt-1 text-xs text-red-500">{errors.amount}</p>}
      </div>

      {/* Category */}
      <div>
        <label className="label-field">Category</label>
        <select
          value={categoryId}
          onChange={e => setCategoryId(e.target.value)}
          className={`input-field ${errors.category ? 'border-red-400 dark:border-red-500' : ''}`}
        >
          <option value="">Select category</option>
          {incomeCategories.map(cat => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
        {errors.category && <p className="mt-1 text-xs text-red-500">{errors.category}</p>}
      </div>

      {/* Account */}
      <div>
        <label className="label-field">Receive to Account</label>
        <select
          value={accountId}
          onChange={e => setAccountId(e.target.value)}
          className={`input-field ${errors.account ? 'border-red-400 dark:border-red-500' : ''}`}
        >
          <option value="">Select account</option>
          {activeAccounts.map(acc => (
            <option key={acc.id} value={acc.id}>
              {acc.name} — {formatCurrency(acc.balance)}
            </option>
          ))}
        </select>
        {errors.account && <p className="mt-1 text-xs text-red-500">{errors.account}</p>}
      </div>

      {/* Date & Time */}
      <div>
        <label className="label-field">Date & Time</label>
        <input
          type="datetime-local"
          value={dateStr}
          onChange={e => setDateStr(e.target.value)}
          className={`input-field ${errors.date ? 'border-red-400 dark:border-red-500' : ''}`}
        />
        {errors.date && <p className="mt-1 text-xs text-red-500">{errors.date}</p>}
      </div>

      {/* Description */}
      <div>
        <label className="label-field">Description</label>
        <input
          type="text"
          value={description}
          onChange={e => setDescription(e.target.value)}
          className={`input-field ${errors.description ? 'border-red-400 dark:border-red-500' : ''}`}
          placeholder="Source of income"
          maxLength={120}
        />
        {errors.description && <p className="mt-1 text-xs text-red-500">{errors.description}</p>}
      </div>

      {/* Notes */}
      <div>
        <label className="label-field">
          Notes <span className="text-zinc-400 dark:text-zinc-500 font-normal">(optional)</span>
        </label>
        <textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          className="input-field resize-none"
          rows={2}
          placeholder="Any extra details..."
          maxLength={300}
        />
      </div>

      {errors.submit && (
        <p className="text-sm text-red-500 text-center">{errors.submit}</p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="btn-primary w-full"
      >
        {isSubmitting ? 'Saving…' : 'Add Income'}
      </button>
    </form>
  )
}
