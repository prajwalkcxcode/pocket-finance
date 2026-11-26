import { useState } from 'react'
import {
  Wallet, Plus, Edit2, Trash2, ArrowLeftRight,
  TrendingDown, TrendingUp, SlidersHorizontal, AlertCircle
} from 'lucide-react'
import { useStore } from '../store/useStore'
import { formatCurrency, toPaisa, toNPR } from '../lib/finance'
import { AccountIcon, getAccountTypeIcon } from '../components/ui/AccountIcon'
import { Modal } from '../components/ui/Modal'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { AddTransferForm } from '../components/forms/AddTransferForm'
import type { Account, AccountType } from '../types'

const PRESET_COLORS = ['#22c55e', '#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ec4899', '#6366f1', '#64748b']

export default function Accounts() {
  const {
    accounts,
    addAccount,
    updateAccount,
    deleteAccount,
    adjustAccountBalance,
    getFinancialSummary,
    getTransactionsWithDetails
  } = useStore()

  const summary = getFinancialSummary()

  // Modal states
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [editingAccount, setEditingAccount] = useState<Account | null>(null)
  const [adjustingAccount, setAdjustingAccount] = useState<Account | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [isTransferOpen, setIsTransferOpen] = useState(false)

  // Form states for Add/Edit
  const [name, setName] = useState('')
  const [type, setType] = useState<AccountType>('bank')
  const [balance, setBalance] = useState('')
  const [color, setColor] = useState(PRESET_COLORS[0])
  const [includeInTotal, setIncludeInTotal] = useState(true)

  // Reconciliation form state
  const [reconcileBalance, setReconcileBalance] = useState('')
  const [reconcileReason, setReconcileReason] = useState('Manual verification')

  function openAddModal() {
    setName('')
    setType('bank')
    setBalance('')
    setColor(PRESET_COLORS[0])
    setIncludeInTotal(true)
    setIsAddOpen(true)
  }

  function openEditModal(acc: Account) {
    setEditingAccount(acc)
    setName(acc.name)
    setType(acc.type)
    setBalance(toNPR(acc.balance).toString())
    setColor(acc.color)
    setIncludeInTotal(acc.includeInTotal)
  }

  function openReconcileModal(acc: Account) {
    setAdjustingAccount(acc)
    setReconcileBalance(toNPR(acc.balance).toString())
    setReconcileReason('Account balance reconciliation')
  }

  async function handleSaveAccount(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return

    const balancePaisa = toPaisa(parseFloat(balance) || 0)
    const icon = getAccountTypeIcon(type)

    if (editingAccount) {
      await updateAccount(editingAccount.id, {
        name: name.trim(),
        type,
        color,
        icon,
        includeInTotal
      })
      setEditingAccount(null)
    } else {
      await addAccount({
        name: name.trim(),
        type,
        balance: balancePaisa,
        color,
        icon,
        isDefault: accounts.length === 0,
        includeInTotal
      })
      setIsAddOpen(false)
    }
  }

  async function handleReconcileSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!adjustingAccount) return
    const newPaisa = toPaisa(parseFloat(reconcileBalance) || 0)
    await adjustAccountBalance(adjustingAccount.id, newPaisa, reconcileReason.trim() || 'Manual adjustment')
    setAdjustingAccount(null)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            My Accounts & Wallets
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Manage every place where your money is stored
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setIsTransferOpen(true)} className="btn-secondary text-xs sm:text-sm">
            <ArrowLeftRight size={16} />
            <span>Transfer Money</span>
          </button>
          <button onClick={openAddModal} className="btn-primary text-xs sm:text-sm">
            <Plus size={16} />
            <span>Add Account</span>
          </button>
        </div>
      </div>

      {/* Combined Balance Banner */}
      <div className="p-6 rounded-3xl bg-zinc-900 text-white border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase text-zinc-400 tracking-wider">
            Combined Total Balance
          </span>
          <div className="text-3xl font-extrabold tracking-tight mt-1">
            {formatCurrency(summary.totalBalance)}
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Includes all active cash, bank, and digital wallet balances
          </p>
        </div>
        <div className="flex gap-4 text-xs">
          <div className="bg-zinc-800/80 px-3 py-2 rounded-xl">
            <div className="text-zinc-400">Cash</div>
            <div className="font-bold text-white mt-0.5">{formatCurrency(summary.cashBalance)}</div>
          </div>
          <div className="bg-zinc-800/80 px-3 py-2 rounded-xl">
            <div className="text-zinc-400">Banks</div>
            <div className="font-bold text-white mt-0.5">{formatCurrency(summary.bankBalance)}</div>
          </div>
          <div className="bg-zinc-800/80 px-3 py-2 rounded-xl">
            <div className="text-zinc-400">Wallets</div>
            <div className="font-bold text-white mt-0.5">{formatCurrency(summary.esewaBalance + summary.khaltiBalance + summary.otherBalance)}</div>
          </div>
        </div>
      </div>

      {/* Accounts List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {accounts.map(acc => (
          <div key={acc.id} className="financial-card flex flex-col justify-between p-5">
            <div>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <AccountIcon iconName={acc.icon} color={acc.color} size={20} />
                  <div>
                    <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                      <span>{acc.name}</span>
                      {acc.isDefault && (
                        <span className="text-[10px] bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-500 font-normal">
                          Default
                        </span>
                      )}
                    </h3>
                    <span className="text-xs text-zinc-400 capitalize">{acc.type}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openEditModal(acc)}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    title="Edit Account"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button
                    onClick={() => setDeletingId(acc.id)}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-red-500 hover:bg-red-500/10"
                    title="Delete Account"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="mt-4">
                <span className="text-xs text-zinc-400">Current Balance</span>
                <div className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 mt-0.5">
                  {formatCurrency(acc.balance)}
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
              <button
                onClick={() => openReconcileModal(acc)}
                className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 flex items-center gap-1 font-medium"
              >
                <SlidersHorizontal size={13} />
                <span>Reconcile / Adjust</span>
              </button>
              {!acc.includeInTotal && (
                <span className="text-[10px] text-amber-500">Excluded from total</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Account Modal */}
      <Modal
        isOpen={isAddOpen || !!editingAccount}
        onClose={() => { setIsAddOpen(false); setEditingAccount(null) }}
        title={editingAccount ? 'Edit Account' : 'Add New Account'}
      >
        <form onSubmit={handleSaveAccount} className="space-y-4">
          <div>
            <label className="label-field">Account Name</label>
            <input
              type="text"
              placeholder="e.g. Nabil Bank, Cash Wallet, eSewa"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="label-field">Account Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as AccountType)}
              className="input-field"
            >
              <option value="bank">Bank Account</option>
              <option value="cash">Cash in Hand</option>
              <option value="esewa">eSewa</option>
              <option value="khalti">Khalti</option>
              <option value="wallet">Digital Wallet</option>
              <option value="savings">Dedicated Savings</option>
              <option value="other">Other Account</option>
            </select>
          </div>

          {!editingAccount && (
            <div>
              <label className="label-field">Initial Balance (NPR)</label>
              <input
                type="number"
                step="0.01"
                placeholder="0.00"
                value={balance}
                onChange={(e) => setBalance(e.target.value)}
                className="input-field"
              />
            </div>
          )}

          <div>
            <label className="label-field">Account Color</label>
            <div className="flex gap-2">
              {PRESET_COLORS.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-7 h-7 rounded-full border-2 transition-transform ${
                    color === c ? 'scale-110 border-zinc-900 dark:border-white' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              id="includeInTotal"
              checked={includeInTotal}
              onChange={(e) => setIncludeInTotal(e.target.checked)}
              className="rounded"
            />
            <label htmlFor="includeInTotal" className="text-xs text-zinc-600 dark:text-zinc-400">
              Include in total combined balance calculations
            </label>
          </div>

          <div className="pt-2">
            <button type="submit" className="btn-primary w-full py-2.5">
              {editingAccount ? 'Save Changes' : 'Create Account'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Reconciliation Modal */}
      <Modal
        isOpen={!!adjustingAccount}
        onClose={() => setAdjustingAccount(null)}
        title={`Reconcile: ${adjustingAccount?.name}`}
      >
        <form onSubmit={handleReconcileSubmit} className="space-y-4">
          <div className="p-3 bg-zinc-100 dark:bg-zinc-800 rounded-xl text-xs text-zinc-600 dark:text-zinc-400">
            Compare with your real-world statement. Enter the actual balance you see in your bank or wallet.
          </div>

          <div>
            <label className="label-field">Actual Real-World Balance (NPR)</label>
            <input
              type="number"
              step="0.01"
              value={reconcileBalance}
              onChange={(e) => setReconcileBalance(e.target.value)}
              className="input-field font-semibold text-lg"
              required
            />
          </div>

          <div>
            <label className="label-field">Reason for Adjustment</label>
            <input
              type="text"
              value={reconcileReason}
              onChange={(e) => setReconcileReason(e.target.value)}
              className="input-field"
              placeholder="e.g. Bank interest, unrecorded tea expense"
              required
            />
          </div>

          {adjustingAccount && (
            <div className="text-xs text-zinc-500">
              Adjustment delta: {formatCurrency(toPaisa(parseFloat(reconcileBalance) || 0) - adjustingAccount.balance)}
            </div>
          )}

          <div className="pt-2">
            <button type="submit" className="btn-primary w-full py-2.5">
              Confirm Reconciliation
            </button>
          </div>
        </form>
      </Modal>

      {/* Transfer Modal */}
      <Modal
        isOpen={isTransferOpen}
        onClose={() => setIsTransferOpen(false)}
        title="Transfer Between Accounts"
      >
        <AddTransferForm onSuccess={() => setIsTransferOpen(false)} />
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        onConfirm={async () => {
          if (deletingId) await deleteAccount(deletingId)
        }}
        title="Delete Account"
        message="Are you sure you want to delete this account? Historical transactions will be retained."
        confirmLabel="Delete Account"
      />
    </div>
  )
}
