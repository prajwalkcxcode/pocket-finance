import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Wallet, TrendingUp, TrendingDown, ArrowDownLeft, ArrowUpRight,
  ArrowLeftRight, HandCoins, ShieldAlert, Sparkles, AlertCircle,
  Calendar, CheckCircle2, Plus, Clock, ChevronRight
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore'
import { formatCurrency, formatDate, toNPR, startOfDay, endOfDay } from '../lib/finance'
import { Modal } from '../components/ui/Modal'
import { AccountIcon } from '../components/ui/AccountIcon'
import { CategoryIcon } from '../components/ui/CategoryIcon'
import { AddExpenseForm } from '../components/forms/AddExpenseForm'
import { AddIncomeForm } from '../components/forms/AddIncomeForm'
import { AddTransferForm } from '../components/forms/AddTransferForm'
import { MobileWidgetCard } from '../components/ui/MobileWidgetCard'

export default function Dashboard() {
  const navigate = useNavigate()
  const {
    accounts,
    debts,
    upcomingPayments,
    getFinancialSummary,
    getTransactionsWithDetails,
  } = useStore()

  const [activeModal, setActiveModal] = useState<'expense' | 'income' | 'transfer' | null>(null)

  const summary = getFinancialSummary()
  const recentTransactions = getTransactionsWithDetails(6)

  // Daily budget limit calculation
  const daysInMonth = 30
  const currentDay = new Date().getDate()
  const remainingDays = Math.max(1, daysInMonth - currentDay)
  const dailySafeSpend = Math.max(0, Math.floor(summary.spendableBalance / remainingDays))
  const remainingDailyAllowance = Math.max(0, dailySafeSpend - summary.todayExpenses)

  // Real financial alerts
  const alerts: { id: string; type: 'warning' | 'info' | 'critical'; title: string; desc: string }[] = []
  
  if (summary.expensesThisMonth > summary.incomeThisMonth && summary.incomeThisMonth > 0) {
    alerts.push({
      id: 'spend_exceeds_income',
      type: 'warning',
      title: 'Monthly Spending Warning',
      desc: `Your expenses (${formatCurrency(summary.expensesThisMonth)}) exceed your recorded income (${formatCurrency(summary.incomeThisMonth)}) this month.`
    })
  }

  const overdueDebts = debts.filter(d => !d.isSettled && d.expectedReturnDate && d.expectedReturnDate < Date.now())
  if (overdueDebts.length > 0) {
    alerts.push({
      id: 'overdue_debt',
      type: 'critical',
      title: 'Overdue Repayment',
      desc: `You have ${overdueDebts.length} debt payment(s) past the expected due date.`
    })
  }

  const upcomingDueSoon = upcomingPayments.filter(p => !p.isPaid && p.dueDate - Date.now() <= 3 * 24 * 60 * 60 * 1000 && p.dueDate >= Date.now())
  if (upcomingDueSoon.length > 0) {
    alerts.push({
      id: 'upcoming_bills',
      type: 'info',
      title: 'Bills Due Soon',
      desc: `${upcomingDueSoon.length} upcoming bill(s) are scheduled within the next 72 hours.`
    })
  }

  return (
    <div className="space-y-6">
      {/* Top Header & Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            pocket.
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Personal Financial Health & Multi-Account Overview
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveModal('expense')}
            className="btn-primary text-xs sm:text-sm"
          >
            <Plus size={16} />
            <span>Add Expense</span>
          </button>
          <button
            onClick={() => setActiveModal('income')}
            className="btn-secondary text-xs sm:text-sm"
          >
            <span>Add Income</span>
          </button>
        </div>
      </div>

      {/* Mobile Glance Widget (Interactive 1-Tap Widget for Mobile Use) */}
      <div className="block lg:hidden">
        <MobileWidgetCard initialSize="medium" showControls={true} />
      </div>

      {/* Financial Alerts */}
      {alerts.length > 0 && (
        <div className="space-y-2">
          {alerts.map(alert => (
            <div
              key={alert.id}
              className={`p-3.5 rounded-2xl flex items-start gap-3 border ${
                alert.type === 'critical'
                  ? 'bg-red-500/10 border-red-500/20 text-red-600 dark:text-red-400'
                  : alert.type === 'warning'
                  ? 'bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400'
                  : 'bg-blue-500/10 border-blue-500/20 text-blue-600 dark:text-blue-400'
              }`}
            >
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <div className="text-xs">
                <span className="font-semibold">{alert.title}: </span>
                <span>{alert.desc}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Main Combined Balance Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-6 rounded-3xl bg-zinc-900 dark:bg-zinc-900 border border-zinc-800 text-white relative overflow-hidden shadow-xl"
      >
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
              Combined Net Worth
            </div>
            <div className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-1 text-white">
              {formatCurrency(summary.totalBalance)}
            </div>
            <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-zinc-300">
              <span className="inline-flex items-center gap-1 bg-zinc-800 px-2.5 py-1 rounded-full">
                Spendable: <strong className="text-emerald-400 font-semibold">{formatCurrency(summary.spendableBalance)}</strong>
              </span>
              {summary.totalBorrowedRemaining > 0 && (
                <span className="inline-flex items-center gap-1 bg-zinc-800 px-2.5 py-1 rounded-full">
                  Debt Owed: <strong className="text-red-400 font-semibold">{formatCurrency(summary.totalBorrowedRemaining)}</strong>
                </span>
              )}
            </div>
          </div>

          {/* Daily Status Box */}
          <div className="p-4 rounded-2xl bg-zinc-800/80 border border-zinc-700/60 max-w-sm w-full">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-zinc-400 font-medium">Safe Daily Spending</span>
              <span className="text-xs font-bold text-emerald-400">{formatCurrency(dailySafeSpend)}/day</span>
            </div>
            <div className="flex items-center justify-between text-xs text-zinc-300 pt-2 border-t border-zinc-700">
              <span>Today's Spending:</span>
              <span className="font-semibold text-white">{formatCurrency(summary.todayExpenses)}</span>
            </div>
            <div className="flex items-center justify-between text-xs text-zinc-300 mt-1">
              <span>Remaining Today:</span>
              <span className={`font-semibold ${remainingDailyAllowance > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                {formatCurrency(remainingDailyAllowance)}
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Secondary Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="financial-card">
          <div className="flex items-center justify-between text-xs text-zinc-500 mb-1">
            <span>Income This Month</span>
            <div className="w-6 h-6 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <TrendingUp size={14} />
            </div>
          </div>
          <div className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-50">
            {formatCurrency(summary.incomeThisMonth)}
          </div>
        </div>

        <div className="financial-card">
          <div className="flex items-center justify-between text-xs text-zinc-500 mb-1">
            <span>Expenses This Month</span>
            <div className="w-6 h-6 rounded-lg bg-red-500/10 text-red-500 flex items-center justify-center">
              <TrendingDown size={14} />
            </div>
          </div>
          <div className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-50">
            {formatCurrency(summary.expensesThisMonth)}
          </div>
        </div>

        <div className="financial-card">
          <div className="flex items-center justify-between text-xs text-zinc-500 mb-1">
            <span>Net Savings</span>
            <div className="w-6 h-6 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center">
              <Sparkles size={14} />
            </div>
          </div>
          <div className={`text-lg sm:text-xl font-bold ${summary.actualSavings >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>
            {formatCurrency(summary.actualSavings)}
          </div>
        </div>

        <div className="financial-card">
          <div className="flex items-center justify-between text-xs text-zinc-500 mb-1">
            <span>People Owe You</span>
            <div className="w-6 h-6 rounded-lg bg-purple-500/10 text-purple-500 flex items-center justify-center">
              <HandCoins size={14} />
            </div>
          </div>
          <div className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-50">
            {formatCurrency(summary.totalLentRemaining)}
          </div>
        </div>
      </div>

      {/* Account Balances Row */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold tracking-wider text-zinc-400 dark:text-zinc-500 uppercase">
            My Accounts
          </h2>
          <button
            onClick={() => navigate('/accounts')}
            className="text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 flex items-center gap-1"
          >
            <span>Manage All</span>
            <ChevronRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {accounts.map(acc => (
            <div
              key={acc.id}
              onClick={() => navigate('/accounts')}
              className="financial-card-hover cursor-pointer"
            >
              <div className="flex items-center gap-2.5 mb-2">
                <AccountIcon iconName={acc.icon} color={acc.color} size={16} />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 truncate">{acc.name}</div>
                  <div className="text-[10px] text-zinc-400 capitalize">{acc.type}</div>
                </div>
              </div>
              <div className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                {formatCurrency(acc.balance)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions Shortcuts */}
      <div className="p-4 rounded-2xl bg-zinc-100/70 dark:bg-zinc-900/40 border border-zinc-200/80 dark:border-zinc-800/80 flex flex-wrap gap-2.5 items-center">
        <span className="text-xs font-semibold text-zinc-500 mr-2">Quick Actions:</span>
        <button
          onClick={() => setActiveModal('expense')}
          className="btn-secondary text-xs py-1.5 px-3"
        >
          <ArrowUpRight size={14} className="text-red-500" />
          <span>Add Expense</span>
        </button>
        <button
          onClick={() => setActiveModal('income')}
          className="btn-secondary text-xs py-1.5 px-3"
        >
          <ArrowDownLeft size={14} className="text-emerald-500" />
          <span>Add Income</span>
        </button>
        <button
          onClick={() => setActiveModal('transfer')}
          className="btn-secondary text-xs py-1.5 px-3"
        >
          <ArrowLeftRight size={14} className="text-blue-500" />
          <span>Transfer</span>
        </button>
        <button
          onClick={() => navigate('/debts')}
          className="btn-secondary text-xs py-1.5 px-3"
        >
          <HandCoins size={14} className="text-purple-500" />
          <span>Borrow / Lend</span>
        </button>
        <button
          onClick={() => navigate('/affordability')}
          className="btn-secondary text-xs py-1.5 px-3"
        >
          <ShieldAlert size={14} className="text-amber-500" />
          <span>Affordability Check</span>
        </button>
      </div>

      {/* Two-Column Lower Section: Recent Transactions & Upcoming Payments */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Transactions (2 cols on large screen) */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold tracking-wider text-zinc-400 dark:text-zinc-500 uppercase">
              Recent Transactions
            </h2>
            <button
              onClick={() => navigate('/transactions')}
              className="text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 flex items-center gap-1"
            >
              <span>View All</span>
              <ChevronRight size={14} />
            </button>
          </div>

          <div className="financial-card p-0 divide-y divide-zinc-100 dark:divide-zinc-800 overflow-hidden">
            {recentTransactions.length === 0 ? (
              <div className="p-8 text-center text-xs text-zinc-400">
                No transactions recorded yet. Tap "Add Expense" or "Add Income" to get started.
              </div>
            ) : (
              recentTransactions.map(tx => {
                const isExpense = tx.type === 'expense'
                const isIncome = tx.type === 'income'
                const isTransfer = tx.type === 'transfer'

                return (
                  <div key={tx.id} className="p-3.5 flex items-center justify-between hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <CategoryIcon
                        iconName={tx.category?.icon ?? (isTransfer ? 'RefreshCw' : 'Wallet')}
                        color={tx.category?.color ?? '#71717a'}
                        size={16}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                          {tx.description}
                        </div>
                        <div className="text-[11px] text-zinc-400 flex items-center gap-1.5">
                          <span>{tx.account?.name ?? 'Account'}</span>
                          {tx.toAccount && <span>→ {tx.toAccount.name}</span>}
                          <span>•</span>
                          <span>{formatDate(tx.date, 'short')}</span>
                        </div>
                      </div>
                    </div>

                    <div className={`text-xs sm:text-sm font-bold shrink-0 ${
                      isIncome ? 'text-emerald-600 dark:text-emerald-400' :
                      isExpense ? 'text-red-600 dark:text-red-400' :
                      'text-zinc-600 dark:text-zinc-300'
                    }`}>
                      {isIncome ? '+' : isExpense ? '-' : ''}{formatCurrency(tx.amount)}
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* Upcoming Payments Schedule */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold tracking-wider text-zinc-400 dark:text-zinc-500 uppercase">
              Upcoming Bills
            </h2>
            <button
              onClick={() => navigate('/payments')}
              className="text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 flex items-center gap-1"
            >
              <span>Manage</span>
              <ChevronRight size={14} />
            </button>
          </div>

          <div className="financial-card p-0 divide-y divide-zinc-100 dark:divide-zinc-800">
            {upcomingPayments.filter(p => !p.isPaid).slice(0, 4).length === 0 ? (
              <div className="p-8 text-center text-xs text-zinc-400">
                No upcoming payments scheduled.
              </div>
            ) : (
              upcomingPayments.filter(p => !p.isPaid).slice(0, 4).map(p => (
                <div key={p.id} className="p-3.5 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">{p.name}</div>
                    <div className="text-[11px] text-zinc-400 flex items-center gap-1 mt-0.5">
                      <Clock size={11} />
                      <span>Due {formatDate(p.dueDate, 'short')}</span>
                    </div>
                  </div>
                  <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                    {formatCurrency(p.amount)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Global Modals */}
      <Modal
        isOpen={activeModal === 'expense'}
        onClose={() => setActiveModal(null)}
        title="Add Expense"
      >
        <AddExpenseForm onSuccess={() => setActiveModal(null)} />
      </Modal>

      <Modal
        isOpen={activeModal === 'income'}
        onClose={() => setActiveModal(null)}
        title="Add Income"
      >
        <AddIncomeForm onSuccess={() => setActiveModal(null)} />
      </Modal>

      <Modal
        isOpen={activeModal === 'transfer'}
        onClose={() => setActiveModal(null)}
        title="Transfer Funds"
      >
        <AddTransferForm onSuccess={() => setActiveModal(null)} />
      </Modal>
    </div>
  )
}
