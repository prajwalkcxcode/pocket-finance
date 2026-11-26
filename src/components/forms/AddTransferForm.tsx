import { useState } from 'react'
import { useStore } from '../../store/useStore'
import { toPaisa, formatCurrency } from '../../lib/finance'

interface AddTransferFormProps {
  onSuccess?: () => void
}

export function AddTransferForm({ onSuccess }: AddTransferFormProps) {
  const { accounts, addTransfer } = useStore()

  const [fromAccountId, setFromAccountId] = useState(accounts[0]?.id ?? '')
  const [toAccountId, setToAccountId] = useState(accounts[1]?.id ?? '')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('Account Transfer')
  const [dateStr, setDateStr] = useState(() => {
    const now = new Date()
    return now.toISOString().slice(0, 16)
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const fromAccount = accounts.find(a => a.id === fromAccountId)

  function validate(): boolean {
    const errs: Record<string, string> = {}
    const parsed = parseFloat(amount)
    if (!amount || isNaN(parsed) || parsed <= 0) {
      errs.amount = 'Enter a valid transfer amount'
    } else if (fromAccount && toPaisa(parsed) > fromAccount.balance) {
      errs.amount = `Insufficient balance in ${fromAccount.name} (${formatCurrency(fromAccount.balance)})`
    }
    if (!fromAccountId) errs.fromAccount = 'Select origin account'
    if (!toAccountId) errs.toAccount = 'Select destination account'
    if (fromAccountId && toAccountId && fromAccountId === toAccountId) {
      errs.toAccount = 'Origin and destination accounts must be different'
    }
    if (!dateStr) errs.date = 'Select date and time'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return

    setIsSubmitting(true)
    try {
      const paisa = toPaisa(parseFloat(amount))
      const dateMs = new Date(dateStr).getTime()
      await addTransfer(fromAccountId, toAccountId, paisa, description.trim() || 'Internal Transfer', dateMs)
      onSuccess?.()
    } catch (err: any) {
      setErrors({ submit: err.message || 'Failed to transfer' })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {errors.submit && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl text-xs">
          {errors.submit}
        </div>
      )}

      <div>
        <label className="label-field">From Account</label>
        <select
          value={fromAccountId}
          onChange={(e) => setFromAccountId(e.target.value)}
          className="input-field"
        >
          {accounts.map(acc => (
            <option key={acc.id} value={acc.id}>
              {acc.name} ({formatCurrency(acc.balance)})
            </option>
          ))}
        </select>
        {errors.fromAccount && <p className="text-red-500 text-xs mt-1">{errors.fromAccount}</p>}
      </div>

      <div>
        <label className="label-field">To Account</label>
        <select
          value={toAccountId}
          onChange={(e) => setToAccountId(e.target.value)}
          className="input-field"
        >
          <option value="">Select target account...</option>
          {accounts.filter(a => a.id !== fromAccountId).map(acc => (
            <option key={acc.id} value={acc.id}>
              {acc.name} ({formatCurrency(acc.balance)})
            </option>
          ))}
        </select>
        {errors.toAccount && <p className="text-red-500 text-xs mt-1">{errors.toAccount}</p>}
      </div>

      <div>
        <label className="label-field">Amount</label>
        <div className={`flex rounded-xl border overflow-hidden focus-within:ring-2 focus-within:ring-offset-0 focus-within:ring-zinc-900 dark:focus-within:ring-zinc-400 ${errors.amount ? 'border-red-400 dark:border-red-500' : 'border-zinc-200 dark:border-zinc-700'}`}>
          <span className="flex items-center px-3.5 bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 text-xs font-semibold tracking-wider border-r border-zinc-200 dark:border-zinc-700 select-none shrink-0">
            NPR
          </span>
          <input
            type="number"
            step="0.01"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="flex-1 px-3 py-2.5 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 text-sm placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none font-semibold"
            inputMode="decimal"
          />
        </div>
        {errors.amount && <p className="text-red-500 text-xs mt-1">{errors.amount}</p>}
      </div>

      <div>
        <label className="label-field">Description</label>
        <input
          type="text"
          placeholder="e.g. Bank load to eSewa"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="input-field"
        />
      </div>

      <div>
        <label className="label-field">Date & Time</label>
        <input
          type="datetime-local"
          value={dateStr}
          onChange={(e) => setDateStr(e.target.value)}
          className="input-field"
        />
        {errors.date && <p className="text-red-500 text-xs mt-1">{errors.date}</p>}
      </div>

      <div className="pt-2 flex justify-end gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary w-full py-2.5"
        >
          {isSubmitting ? 'Transferring...' : 'Transfer Funds'}
        </button>
      </div>
    </form>
  )
}
