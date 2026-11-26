import { useState, useMemo } from 'react'
import {
  Search, Filter, ArrowUpRight, ArrowDownLeft, ArrowLeftRight,
  HandCoins, RefreshCw, Trash2, Calendar, Download, Plus
} from 'lucide-react'
import { useStore } from '../store/useStore'
import { formatCurrency, formatDate, formatTime, toNPR } from '../lib/finance'
import { CategoryIcon } from '../components/ui/CategoryIcon'
import { Modal } from '../components/ui/Modal'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { AddExpenseForm } from '../components/forms/AddExpenseForm'
import { AddIncomeForm } from '../components/forms/AddIncomeForm'
import { AddTransferForm } from '../components/forms/AddTransferForm'
import type { TransactionWithDetails, TransactionType } from '../types'

export default function Transactions() {
  const {
    transactions,
    accounts,
    categories,
    deleteTransaction,
    getTransactionsWithDetails,
  } = useStore()

  const allTxDetails = getTransactionsWithDetails()

  // Filter states
  const [search, setSearch] = useState('')
  const [selectedType, setSelectedType] = useState<string>('all')
  const [selectedAccount, setSelectedAccount] = useState<string>('all')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [selectedDateRange, setSelectedDateRange] = useState<string>('all')

  // Modals
  const [activeModal, setActiveModal] = useState<'expense' | 'income' | 'transfer' | null>(null)
  const [selectedTx, setSelectedTx] = useState<TransactionWithDetails | null>(null)
  const [deletingTxId, setDeletingTxId] = useState<string | null>(null)

  // Filter logic
  const filteredTxs = useMemo(() => {
    return allTxDetails.filter(tx => {
      // Search
      if (search.trim()) {
        const q = search.toLowerCase()
        const matchesDesc = tx.description.toLowerCase().includes(q)
        const matchesNotes = tx.notes?.toLowerCase().includes(q)
        const matchesAccount = tx.account?.name.toLowerCase().includes(q)
        const matchesCategory = tx.category?.name.toLowerCase().includes(q)
        if (!matchesDesc && !matchesNotes && !matchesAccount && !matchesCategory) {
          return false
        }
      }

      // Type
      if (selectedType !== 'all') {
        if (selectedType === 'income' && tx.type !== 'income') return false
        if (selectedType === 'expense' && tx.type !== 'expense') return false
        if (selectedType === 'transfer' && tx.type !== 'transfer') return false
        if (selectedType === 'debt' && !['borrow', 'lend', 'repay_borrow', 'collect_lend'].includes(tx.type)) return false
      }

      // Account
      if (selectedAccount !== 'all') {
        if (tx.accountId !== selectedAccount && tx.toAccountId !== selectedAccount) {
          return false
        }
      }

      // Category
      if (selectedCategory !== 'all' && tx.categoryId !== selectedCategory) {
        return false
      }

      // Date Range
      if (selectedDateRange !== 'all') {
        const now = Date.now()
        const dayMs = 24 * 60 * 60 * 1000
        if (selectedDateRange === 'today' && now - tx.date > dayMs) return false
        if (selectedDateRange === 'week' && now - tx.date > 7 * dayMs) return false
        if (selectedDateRange === 'month' && now - tx.date > 30 * dayMs) return false
      }

      return true
    })
  }, [allTxDetails, search, selectedType, selectedAccount, selectedCategory, selectedDateRange])

  // Summary of filtered items
  const summary = useMemo(() => {
    let income = 0
    let expense = 0
    filteredTxs.forEach(tx => {
      if (tx.type === 'income') income += tx.amount
      else if (tx.type === 'expense') expense += tx.amount
    })
    return { income, expense, net: income - expense, count: filteredTxs.length }
  }, [filteredTxs])

  // Group by Date
  const groupedTxs = useMemo(() => {
    const groups: { [key: string]: TransactionWithDetails[] } = {}
    filteredTxs.forEach(tx => {
      const dateKey = new Date(tx.date).toLocaleDateString('en-CA') // YYYY-MM-DD
      if (!groups[dateKey]) groups[dateKey] = []
      groups[dateKey].push(tx)
    })
    return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a))
  }, [filteredTxs])

  function exportCSV() {
    if (filteredTxs.length === 0) return
    const headers = ['Date', 'Time', 'Type', 'Description', 'Category', 'Account', 'To Account', 'Amount (NPR)', 'Notes']
    const rows = filteredTxs.map(tx => [
      formatDate(tx.date, 'short'),
      formatTime(tx.date),
      tx.type,
      `"${tx.description.replace(/"/g, '""')}"`,
      `"${tx.category?.name ?? ''}"`,
      `"${tx.account?.name ?? ''}"`,
      `"${tx.toAccount?.name ?? ''}"`,
      toNPR(tx.amount),
      `"${(tx.notes ?? '').replace(/"/g, '""')}"`
    ])
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `pocket_transactions_${new Date().toISOString().slice(0, 10)}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            All Transactions
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Full ledger of income, expenses, internal transfers, and debt settlements
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={exportCSV}
            className="btn-secondary text-xs sm:text-sm"
            title="Export filtered records to CSV"
          >
            <Download size={15} />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => setActiveModal('expense')}
            className="btn-primary text-xs sm:text-sm"
          >
            <Plus size={16} />
            <span>Add Entry</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="financial-card py-3">
          <span className="text-[11px] text-zinc-400 font-medium uppercase">Filtered Records</span>
          <div className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mt-0.5">{summary.count} entries</div>
        </div>
        <div className="financial-card py-3">
          <span className="text-[11px] text-zinc-400 font-medium uppercase">Total Income</span>
          <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">{formatCurrency(summary.income)}</div>
        </div>
        <div className="financial-card py-3">
          <span className="text-[11px] text-zinc-400 font-medium uppercase">Total Expenses</span>
          <div className="text-lg font-bold text-red-600 dark:text-red-400 mt-0.5">{formatCurrency(summary.expense)}</div>
        </div>
        <div className="financial-card py-3">
          <span className="text-[11px] text-zinc-400 font-medium uppercase">Net Cash Flow</span>
          <div className={`text-lg font-bold mt-0.5 ${summary.net >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>
            {formatCurrency(summary.net)}
          </div>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="financial-card space-y-3 p-4">
        {/* Search */}
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            placeholder="Search transactions by description, notes, category, account..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-9"
          />
        </div>

        {/* Dropdowns row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="input-field text-xs py-2"
            >
              <option value="all">All Types</option>
              <option value="expense">Expenses Only</option>
              <option value="income">Income Only</option>
              <option value="transfer">Transfers Only</option>
              <option value="debt">Debt Movements</option>
            </select>
          </div>

          <div>
            <select
              value={selectedAccount}
              onChange={(e) => setSelectedAccount(e.target.value)}
              className="input-field text-xs py-2"
            >
              <option value="all">All Accounts</option>
              {accounts.map(a => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="input-field text-xs py-2"
            >
              <option value="all">All Categories</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={selectedDateRange}
              onChange={(e) => setSelectedDateRange(e.target.value)}
              className="input-field text-xs py-2"
            >
              <option value="all">All Time</option>
              <option value="today">Today</option>
              <option value="week">Past 7 Days</option>
              <option value="month">Past 30 Days</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grouped Transaction List */}
      <div className="space-y-4">
        {groupedTxs.length === 0 ? (
          <div className="financial-card py-16 text-center">
            <p className="text-sm text-zinc-500">No transactions match your current filters.</p>
          </div>
        ) : (
          groupedTxs.map(([dateKey, txs]) => {
            const dateMs = new Date(dateKey).getTime()
            return (
              <div key={dateKey} className="space-y-1.5">
                <div className="px-2 text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center justify-between">
                  <span>{formatDate(dateMs, 'long')}</span>
                  <span>{txs.length} transactions</span>
                </div>

                <div className="financial-card p-0 divide-y divide-zinc-100 dark:divide-zinc-800 overflow-hidden">
                  {txs.map(tx => {
                    const isExpense = tx.type === 'expense'
                    const isIncome = tx.type === 'income'
                    const isTransfer = tx.type === 'transfer'

                    return (
                      <div
                        key={tx.id}
                        onClick={() => setSelectedTx(tx)}
                        className="p-3.5 flex items-center justify-between hover:bg-zinc-50 dark:hover:bg-zinc-800/50 cursor-pointer transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <CategoryIcon
                            iconName={tx.category?.icon ?? (isTransfer ? 'RefreshCw' : 'Wallet')}
                            color={tx.category?.color ?? '#71717a'}
                            size={16}
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate flex items-center gap-2">
                              <span>{tx.description}</span>
                              {tx.isEssential && (
                                <span className="text-[10px] bg-zinc-100 dark:bg-zinc-800 text-zinc-500 px-1.5 py-0.2 rounded font-normal">
                                  Essential
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-zinc-400 flex items-center gap-1.5 mt-0.5">
                              <span>{tx.account?.name ?? 'Unknown Account'}</span>
                              {tx.toAccount && <span>→ {tx.toAccount.name}</span>}
                              <span>•</span>
                              <span>{formatTime(tx.date)}</span>
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className={`text-xs sm:text-sm font-bold ${
                            isIncome ? 'text-emerald-600 dark:text-emerald-400' :
                            isExpense ? 'text-red-600 dark:text-red-400' :
                            'text-zinc-700 dark:text-zinc-300'
                          }`}>
                            {isIncome ? '+' : isExpense ? '-' : ''}{formatCurrency(tx.amount)}
                          </div>
                          <div className="text-[10px] text-zinc-400 capitalize">
                            {tx.type.replace('_', ' ')}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Detail Modal */}
      <Modal
        isOpen={!!selectedTx}
        onClose={() => setSelectedTx(null)}
        title="Transaction Details"
      >
        {selectedTx && (
          <div className="space-y-4">
            <div className="text-center py-4 border-b border-zinc-100 dark:border-zinc-800">
              <span className="text-xs text-zinc-400 uppercase tracking-wider">Amount</span>
              <div className={`text-3xl font-extrabold mt-1 ${
                selectedTx.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' :
                selectedTx.type === 'expense' ? 'text-red-600 dark:text-red-400' :
                'text-zinc-900 dark:text-zinc-100'
              }`}>
                {selectedTx.type === 'income' ? '+' : selectedTx.type === 'expense' ? '-' : ''}{formatCurrency(selectedTx.amount)}
              </div>
              <div className="text-xs text-zinc-500 capitalize mt-1">
                {selectedTx.type.replace('_', ' ')}
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between py-1.5 border-b border-zinc-100 dark:border-zinc-800">
                <span className="text-zinc-400">Description</span>
                <span className="font-semibold text-zinc-800 dark:text-zinc-200">{selectedTx.description}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-zinc-100 dark:border-zinc-800">
                <span className="text-zinc-400">Account</span>
                <span className="font-semibold text-zinc-800 dark:text-zinc-200">{selectedTx.account?.name ?? '—'}</span>
              </div>
              {selectedTx.toAccount && (
                <div className="flex justify-between py-1.5 border-b border-zinc-100 dark:border-zinc-800">
                  <span className="text-zinc-400">To Destination</span>
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">{selectedTx.toAccount.name}</span>
                </div>
              )}
              {selectedTx.category && (
                <div className="flex justify-between py-1.5 border-b border-zinc-100 dark:border-zinc-800">
                  <span className="text-zinc-400">Category</span>
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">{selectedTx.category.name}</span>
                </div>
              )}
              <div className="flex justify-between py-1.5 border-b border-zinc-100 dark:border-zinc-800">
                <span className="text-zinc-400">Date & Time</span>
                <span className="font-semibold text-zinc-800 dark:text-zinc-200">{formatDate(selectedTx.date, 'long')} at {formatTime(selectedTx.date)}</span>
              </div>
              {selectedTx.notes && (
                <div className="py-1.5 border-b border-zinc-100 dark:border-zinc-800">
                  <span className="text-zinc-400 block mb-1">Notes</span>
                  <p className="text-zinc-800 dark:text-zinc-200 bg-zinc-50 dark:bg-zinc-800/50 p-2.5 rounded-xl">{selectedTx.notes}</p>
                </div>
              )}
            </div>

            <div className="pt-3 flex justify-between">
              <button
                onClick={() => {
                  setDeletingTxId(selectedTx.id)
                  setSelectedTx(null)
                }}
                className="btn-danger text-xs py-2 px-3"
              >
                <Trash2 size={14} />
                <span>Delete Record</span>
              </button>
              <button
                onClick={() => setSelectedTx(null)}
                className="btn-secondary text-xs py-2 px-4"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deletingTxId}
        onClose={() => setDeletingTxId(null)}
        onConfirm={async () => {
          if (deletingTxId) await deleteTransaction(deletingTxId)
        }}
        title="Delete Transaction"
        message="Are you sure you want to delete this transaction? Account balance changes caused by this transaction will be safely recalculated."
        confirmLabel="Delete Transaction"
      />

      {/* Quick Add Modals */}
      <Modal
        isOpen={activeModal === 'expense'}
        onClose={() => setActiveModal(null)}
        title="Add Expense"
      >
        <AddExpenseForm onSuccess={() => setActiveModal(null)} />
      </Modal>
    </div>
  )
}
