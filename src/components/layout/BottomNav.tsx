import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, ArrowLeftRight, Wallet, Plus, Menu,
  X, ArrowDownLeft, ArrowUpRight, Compass, Target,
  HandCoins, CalendarClock, BarChart3, Sparkles, Flame,
  ShieldAlert, Settings, HardDrive, PieChart, Sun, Moon,
  Smartphone
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Modal } from '../ui/Modal'
import { AddExpenseForm } from '../forms/AddExpenseForm'
import { AddIncomeForm } from '../forms/AddIncomeForm'
import { AddTransferForm } from '../forms/AddTransferForm'
import { useStore } from '../../store/useStore'

export function BottomNav() {
  const navigate = useNavigate()
  const { theme, setTheme } = useStore()
  const [showQuickSheet, setShowQuickSheet] = useState(false)
  const [showMoreMenu, setShowMoreMenu] = useState(false)
  const [activeModal, setActiveModal] = useState<'expense' | 'income' | 'transfer' | null>(null)

  const moreLinks = [
    { label: 'Income', path: '/income', icon: ArrowDownLeft },
    { label: 'Expenses', path: '/expenses', icon: ArrowUpRight },
    { label: 'Budgets', path: '/budgets', icon: PieChart },
    { label: 'Money Planner', path: '/planner', icon: Compass },
    { label: 'Savings Goals', path: '/savings', icon: Target },
    { label: 'Borrowed & Lent', path: '/debts', icon: HandCoins },
    { label: 'Upcoming Payments', path: '/payments', icon: CalendarClock },
    { label: 'Insights & Charts', path: '/insights', icon: BarChart3 },
    { label: 'Smart Advice', path: '/advice', icon: Sparkles },
    { label: 'No-Spend Challenge', path: '/challenge', icon: Flame },
    { label: 'Affordability Check', path: '/affordability', icon: ShieldAlert },
    { label: 'Mobile Widget', path: '/widget', icon: Smartphone },
    { label: 'Settings', path: '/settings', icon: Settings },
    { label: 'Backup & Restore', path: '/backup', icon: HardDrive },
  ]

  return (
    <>
      {/* Mobile Bottom Bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-lg border-t border-zinc-200 dark:border-zinc-800 px-4 py-2 flex items-center justify-around">
        <NavLink
          to="/"
          className={({ isActive }) => `flex flex-col items-center gap-0.5 text-[10px] font-medium transition-colors ${
            isActive ? 'text-zinc-900 dark:text-zinc-100' : 'text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300'
          }`}
        >
          <LayoutDashboard size={20} />
          <span>Overview</span>
        </NavLink>

        <NavLink
          to="/accounts"
          className={({ isActive }) => `flex flex-col items-center gap-0.5 text-[10px] font-medium transition-colors ${
            isActive ? 'text-zinc-900 dark:text-zinc-100' : 'text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300'
          }`}
        >
          <Wallet size={20} />
          <span>Accounts</span>
        </NavLink>

        {/* Center Floating Plus Button */}
        <div className="relative -top-5">
          <button
            onClick={() => setShowQuickSheet(!showQuickSheet)}
            className="w-12 h-12 rounded-full bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 flex items-center justify-center shadow-lg shadow-zinc-950/20 active:scale-95 transition-transform"
            aria-label="Add Transaction"
          >
            <motion.div animate={{ rotate: showQuickSheet ? 45 : 0 }} transition={{ duration: 0.15 }}>
              <Plus size={24} />
            </motion.div>
          </button>
        </div>

        <NavLink
          to="/transactions"
          className={({ isActive }) => `flex flex-col items-center gap-0.5 text-[10px] font-medium transition-colors ${
            isActive ? 'text-zinc-900 dark:text-zinc-100' : 'text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300'
          }`}
        >
          <ArrowLeftRight size={20} />
          <span>History</span>
        </NavLink>

        <button
          onClick={() => setShowMoreMenu(true)}
          className="flex flex-col items-center gap-0.5 text-[10px] font-medium text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
        >
          <Menu size={20} />
          <span>More</span>
        </button>
      </nav>

      {/* Quick Action Popover */}
      <AnimatePresence>
        {showQuickSheet && (
          <>
            <div
              className="lg:hidden fixed inset-0 z-40 bg-black/40 backdrop-blur-xs"
              onClick={() => setShowQuickSheet(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="lg:hidden fixed bottom-20 left-6 right-6 z-50 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-3 shadow-2xl space-y-1.5"
            >
              <button
                onClick={() => { setShowQuickSheet(false); setActiveModal('expense') }}
                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 text-left transition-colors"
              >
                <div className="w-9 h-9 rounded-xl bg-red-500/10 text-red-500 flex items-center justify-center">
                  <ArrowUpRight size={18} />
                </div>
                <div>
                  <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Add Expense</div>
                  <div className="text-[11px] text-zinc-400">Record a payment or purchase</div>
                </div>
              </button>

              <button
                onClick={() => { setShowQuickSheet(false); setActiveModal('income') }}
                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 text-left transition-colors"
              >
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                  <ArrowDownLeft size={18} />
                </div>
                <div>
                  <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Add Income</div>
                  <div className="text-[11px] text-zinc-400">Record salary, allowance, or gift</div>
                </div>
              </button>

              <button
                onClick={() => { setShowQuickSheet(false); setActiveModal('transfer') }}
                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 text-left transition-colors"
              >
                <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
                  <ArrowLeftRight size={18} />
                </div>
                <div>
                  <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Transfer Money</div>
                  <div className="text-[11px] text-zinc-400">Move between bank, eSewa, cash</div>
                </div>
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Full More Menu Sheet */}
      <AnimatePresence>
        {showMoreMenu && (
          <motion.div
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="lg:hidden fixed inset-0 z-50 bg-white dark:bg-zinc-900 flex flex-col"
          >
            <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-zinc-900 dark:bg-white flex items-center justify-center text-white dark:text-zinc-900 font-bold text-xs">
                  p.
                </div>
                <span className="font-bold text-base text-zinc-900 dark:text-zinc-100">Menu & Features</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                  className="p-2 rounded-xl text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={theme}
                      initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
                      animate={{ rotate: 0, opacity: 1, scale: 1 }}
                      exit={{ rotate: 90, opacity: 0, scale: 0.5 }}
                      transition={{ duration: 0.18, type: 'spring', stiffness: 260, damping: 20 }}
                      style={{ display: 'flex' }}
                    >
                      {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                    </motion.div>
                  </AnimatePresence>
                </button>
                <button
                  onClick={() => setShowMoreMenu(false)}
                  className="p-2 rounded-xl text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 grid grid-cols-2 gap-2.5">
              {moreLinks.map(link => {
                const Icon = link.icon
                return (
                  <button
                    key={link.path}
                    onClick={() => {
                      setShowMoreMenu(false)
                      navigate(link.path)
                    }}
                    className="flex flex-col items-start p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-800/80 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors text-left"
                  >
                    <Icon size={20} className="text-zinc-600 dark:text-zinc-300 mb-2" />
                    <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">{link.label}</span>
                  </button>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Action Modals */}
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
    </>
  )
}
