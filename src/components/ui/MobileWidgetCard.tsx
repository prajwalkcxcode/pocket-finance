import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Plus, ArrowUpRight, ArrowDownLeft, ArrowLeftRight,
  Sparkles, Wallet, Smartphone, ShieldCheck, ChevronRight
} from 'lucide-react'
import { useStore } from '../../store/useStore'
import { formatCurrency } from '../../lib/finance'
import { Modal } from './Modal'
import { AddExpenseForm } from '../forms/AddExpenseForm'
import { AddIncomeForm } from '../forms/AddIncomeForm'
import { AddTransferForm } from '../forms/AddTransferForm'

interface MobileWidgetCardProps {
  initialSize?: 'small' | 'medium' | 'large'
  showControls?: boolean
}

export function MobileWidgetCard({ initialSize = 'medium', showControls = true }: MobileWidgetCardProps) {
  const [size, setSize] = useState<'small' | 'medium' | 'large'>(initialSize)
  const [modalType, setModalType] = useState<'expense' | 'income' | 'transfer' | null>(null)

  const { accounts, getFinancialSummary, getTransactionsWithDetails } = useStore()
  const summary = getFinancialSummary()
  const recent = getTransactionsWithDetails(3)

  const daysInMonth = 30
  const currentDay = new Date().getDate()
  const remainingDays = Math.max(1, daysInMonth - currentDay)
  const dailySafeSpend = Math.max(0, Math.floor(summary.spendableBalance / remainingDays))

  const cashAcc = accounts.find(a => a.type === 'cash')
  const bankAcc = accounts.find(a => a.type === 'bank')
  const esewaAcc = accounts.find(a => a.name.toLowerCase().includes('esewa'))
  const khaltiAcc = accounts.find(a => a.name.toLowerCase().includes('khalti'))

  return (
    <div className="w-full">
      {/* Widget Size Selector Controls */}
      {showControls && (
        <div className="flex items-center justify-between mb-2.5 px-1">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[11px] font-semibold tracking-wider text-zinc-500 dark:text-zinc-400 uppercase">
              Mobile Home Widget
            </span>
          </div>

          <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800/80 p-0.5 rounded-lg border border-zinc-200/80 dark:border-zinc-700/80">
            {(['small', 'medium', 'large'] as const).map(s => (
              <button
                key={s}
                onClick={() => setSize(s)}
                className={`text-[10px] font-medium px-2 py-0.5 rounded-md transition-colors capitalize ${
                  size === s
                    ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100 shadow-2xs'
                    : 'text-zinc-500 hover:text-zinc-700 dark:text-zinc-400'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Widget Frame */}
      <motion.div
        layout
        transition={{ type: 'spring', stiffness: 350, damping: 30 }}
        className="relative overflow-hidden rounded-3xl bg-linear-to-b from-zinc-900 via-zinc-900 to-zinc-950 text-white p-4 sm:p-5 shadow-xl border border-zinc-800/90"
      >
        {/* Subtle decorative mesh background glow */}
        <div className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 bg-emerald-500/10 rounded-full blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 -left-12 w-36 h-36 bg-blue-500/10 rounded-full blur-2xl" />

        {/* Header row */}
        <div className="relative flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
              <span className="text-emerald-400 text-xs font-bold">p.</span>
            </div>
            <span className="text-xs font-bold tracking-tight text-zinc-200">pocket.</span>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-800/80 border border-zinc-700/60 text-zinc-400 font-mono">
            Glance 2.0
          </span>
        </div>

        {/* Small Widget View */}
        {size === 'small' && (
          <div className="space-y-3">
            <div>
              <p className="text-[10px] font-medium text-zinc-400 uppercase tracking-wider">Total Balance</p>
              <h3 className="text-xl font-bold tracking-tight text-white mt-0.5">
                {formatCurrency(summary.totalBalance)}
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-800/80">
              <div className="bg-zinc-800/40 rounded-xl p-2 border border-zinc-800/60">
                <span className="text-[9px] text-zinc-400 block">Today</span>
                <span className="text-xs font-semibold text-red-400">
                  {formatCurrency(summary.todayExpenses)}
                </span>
              </div>
              <div className="bg-zinc-800/40 rounded-xl p-2 border border-zinc-800/60">
                <span className="text-[9px] text-zinc-400 block">Daily Safe</span>
                <span className="text-xs font-semibold text-emerald-400">
                  {formatCurrency(dailySafeSpend)}
                </span>
              </div>
            </div>

            <div className="flex gap-1.5 pt-1">
              <button
                onClick={() => setModalType('expense')}
                className="flex-1 py-1.5 px-2 bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-300 rounded-xl text-[11px] font-medium flex items-center justify-center gap-1 transition-colors"
              >
                <Plus size={12} /> Expense
              </button>
              <button
                onClick={() => setModalType('income')}
                className="flex-1 py-1.5 px-2 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 rounded-xl text-[11px] font-medium flex items-center justify-center gap-1 transition-colors"
              >
                <Plus size={12} /> Income
              </button>
            </div>
          </div>
        )}

        {/* Medium Widget View */}
        {size === 'medium' && (
          <div className="space-y-3.5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[10px] font-medium text-zinc-400 uppercase tracking-wider">Total Balance</p>
                <h3 className="text-2xl font-bold tracking-tight text-white mt-0.5">
                  {formatCurrency(summary.totalBalance)}
                </h3>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-zinc-400 block">Spendable</span>
                <span className="text-sm font-semibold text-emerald-400">
                  {formatCurrency(summary.spendableBalance)}
                </span>
              </div>
            </div>

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-3 gap-2 py-2 px-2.5 rounded-2xl bg-zinc-800/40 border border-zinc-800/60">
              <div>
                <span className="text-[9px] text-zinc-400 block">Today Spent</span>
                <span className="text-xs font-semibold text-red-400">
                  {formatCurrency(summary.todayExpenses)}
                </span>
              </div>
              <div>
                <span className="text-[9px] text-zinc-400 block">Daily Safe Limit</span>
                <span className="text-xs font-semibold text-emerald-400">
                  {formatCurrency(dailySafeSpend)}
                </span>
              </div>
              <div>
                <span className="text-[9px] text-zinc-400 block">Days Left</span>
                <span className="text-xs font-semibold text-zinc-200">
                  {remainingDays} days
                </span>
              </div>
            </div>

            {/* 1-Tap Fast Actions */}
            <div className="grid grid-cols-3 gap-2 pt-1">
              <button
                onClick={() => setModalType('expense')}
                className="py-2 px-2.5 bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-300 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
              >
                <ArrowUpRight size={14} /> + Expense
              </button>
              <button
                onClick={() => setModalType('income')}
                className="py-2 px-2.5 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
              >
                <ArrowDownLeft size={14} /> + Income
              </button>
              <button
                onClick={() => setModalType('transfer')}
                className="py-2 px-2.5 bg-blue-500/15 hover:bg-blue-500/25 border border-blue-500/30 text-blue-300 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
              >
                <ArrowLeftRight size={14} /> Transfer
              </button>
            </div>
          </div>
        )}

        {/* Large Widget View */}
        {size === 'large' && (
          <div className="space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[10px] font-medium text-zinc-400 uppercase tracking-wider">Total Available</p>
                <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mt-0.5">
                  {formatCurrency(summary.totalBalance)}
                </h3>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-zinc-400 block">Safe Daily Spend</span>
                <span className="text-sm font-semibold text-emerald-400">
                  {formatCurrency(dailySafeSpend)} / day
                </span>
              </div>
            </div>

            {/* Account Quick Pills */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="bg-zinc-800/50 rounded-xl p-2.5 border border-zinc-800/70">
                <span className="text-[9px] text-zinc-400 block font-medium">Cash</span>
                <span className="text-xs font-bold text-white mt-0.5 block">
                  {formatCurrency(cashAcc?.balance ?? 0)}
                </span>
              </div>
              <div className="bg-zinc-800/50 rounded-xl p-2.5 border border-zinc-800/70">
                <span className="text-[9px] text-zinc-400 block font-medium">Bank</span>
                <span className="text-xs font-bold text-white mt-0.5 block">
                  {formatCurrency(bankAcc?.balance ?? 0)}
                </span>
              </div>
              <div className="bg-zinc-800/50 rounded-xl p-2.5 border border-zinc-800/70">
                <span className="text-[9px] text-zinc-400 block font-medium">eSewa</span>
                <span className="text-xs font-bold text-emerald-400 mt-0.5 block">
                  {formatCurrency(esewaAcc?.balance ?? 0)}
                </span>
              </div>
              <div className="bg-zinc-800/50 rounded-xl p-2.5 border border-zinc-800/70">
                <span className="text-[9px] text-zinc-400 block font-medium">Khalti</span>
                <span className="text-xs font-bold text-purple-400 mt-0.5 block">
                  {formatCurrency(khaltiAcc?.balance ?? 0)}
                </span>
              </div>
            </div>

            {/* Recent Mini Transactions */}
            <div className="pt-2 border-t border-zinc-800/80 space-y-1.5">
              <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                Recent Activity
              </p>
              {recent.length === 0 ? (
                <p className="text-xs text-zinc-500 py-1">No transactions recorded yet.</p>
              ) : (
                recent.slice(0, 2).map(tx => (
                  <div key={tx.id} className="flex items-center justify-between text-xs py-1">
                    <span className="text-zinc-300 truncate max-w-[170px]">{tx.description}</span>
                    <span className={tx.type === 'income' ? 'text-emerald-400 font-semibold' : 'text-zinc-200 font-semibold'}>
                      {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                    </span>
                  </div>
                ))
              )}
            </div>

            {/* Action Bar */}
            <div className="grid grid-cols-3 gap-2 pt-1">
              <button
                onClick={() => setModalType('expense')}
                className="py-2 px-2.5 bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-300 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
              >
                <ArrowUpRight size={14} /> + Expense
              </button>
              <button
                onClick={() => setModalType('income')}
                className="py-2 px-2.5 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
              >
                <ArrowDownLeft size={14} /> + Income
              </button>
              <button
                onClick={() => setModalType('transfer')}
                className="py-2 px-2.5 bg-blue-500/15 hover:bg-blue-500/25 border border-blue-500/30 text-blue-300 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
              >
                <ArrowLeftRight size={14} /> Transfer
              </button>
            </div>
          </div>
        )}
      </motion.div>

      {/* Modals for 1-Tap Entry */}
      <Modal
        isOpen={modalType === 'expense'}
        onClose={() => setModalType(null)}
        title="Add Expense"
      >
        <AddExpenseForm onSuccess={() => setModalType(null)} />
      </Modal>

      <Modal
        isOpen={modalType === 'income'}
        onClose={() => setModalType(null)}
        title="Add Income"
      >
        <AddIncomeForm onSuccess={() => setModalType(null)} />
      </Modal>

      <Modal
        isOpen={modalType === 'transfer'}
        onClose={() => setModalType(null)}
        title="Transfer Funds"
      >
        <AddTransferForm onSuccess={() => setModalType(null)} />
      </Modal>
    </div>
  )
}
