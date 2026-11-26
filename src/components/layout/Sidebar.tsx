import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, ArrowLeftRight, ArrowDownLeft, ArrowUpRight,
  Wallet, PieChart, Compass, Target, HandCoins, CalendarClock,
  BarChart3, Sparkles, Flame, ShieldAlert, Settings, HardDrive,
  Sun, Moon, Smartphone
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '../../store/useStore'
export function Sidebar() {
  const { theme, setTheme } = useStore()

  const navSections = [
    {
      title: 'OVERVIEW',
      items: [
        { label: 'Dashboard', path: '/', icon: LayoutDashboard },
        { label: 'All Transactions', path: '/transactions', icon: ArrowLeftRight },
        { label: 'Income', path: '/income', icon: ArrowDownLeft },
        { label: 'Expenses', path: '/expenses', icon: ArrowUpRight },
      ]
    },
    {
      title: 'MONEY MANAGEMENT',
      items: [
        { label: 'My Accounts', path: '/accounts', icon: Wallet },
        { label: 'Budgets', path: '/budgets', icon: PieChart },
        { label: 'Money Planner', path: '/planner', icon: Compass },
        { label: 'Savings Goals', path: '/savings', icon: Target },
        { label: 'Borrowed & Lent', path: '/debts', icon: HandCoins },
        { label: 'Upcoming Payments', path: '/payments', icon: CalendarClock },
      ]
    },
    {
      title: 'ANALYTICS & SMART',
      items: [
        { label: 'Insights & Reports', path: '/insights', icon: BarChart3 },
        { label: 'Smart Advice', path: '/advice', icon: Sparkles },
        { label: 'No-Spend Challenge', path: '/challenge', icon: Flame },
        { label: 'Affordability Check', path: '/affordability', icon: ShieldAlert },
        { label: 'Mobile Widget', path: '/widget', icon: Smartphone },
      ]
    },
    {
      title: 'SYSTEM',
      items: [
        { label: 'Settings', path: '/settings', icon: Settings },
        { label: 'Backup & Restore', path: '/backup', icon: HardDrive },
      ]
    }
  ]

  return (
    <aside className="w-64 border-r border-zinc-200 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/70 backdrop-blur-md flex flex-col h-screen sticky top-0 select-none">
      {/* Brand Header */}
      <div className="p-5 flex items-center justify-between border-b border-zinc-200/80 dark:border-zinc-800/80">
        <NavLink to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-zinc-900 dark:bg-white flex items-center justify-center shadow-sm">
            <span className="text-white dark:text-zinc-900 font-bold text-sm tracking-tighter">p.</span>
          </div>
          <div>
            <span className="font-bold text-base tracking-tight text-zinc-900 dark:text-zinc-50">pocket.</span>
            <span className="block text-[10px] text-zinc-400 font-medium tracking-wide">FINANCIAL SUITE</span>
          </div>
        </NavLink>
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="p-2 rounded-xl text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          title="Toggle color theme"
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
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </motion.div>
          </AnimatePresence>
        </button>
      </div>

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {navSections.map(section => (
          <div key={section.title}>
            <div className="px-3 mb-2 text-[10px] font-semibold tracking-wider text-zinc-400 dark:text-zinc-500 uppercase">
              {section.title}
            </div>
            <nav className="space-y-0.5">
              {section.items.map(item => {
                const Icon = item.icon
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/'}
                    className={({ isActive }) => `
                      flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all duration-150
                      ${isActive
                        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 shadow-sm'
                        : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100/80 dark:hover:bg-zinc-800/60 hover:text-zinc-900 dark:hover:text-zinc-200'
                      }
                    `}
                  >
                    <Icon size={16} />
                    <span>{item.label}</span>
                  </NavLink>
                )
              })}
            </nav>
          </div>
        ))}
      </div>

      {/* User / Offline Badge Footer */}
      <div className="p-4 border-t border-zinc-200/80 dark:border-zinc-800/80">
        <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/60 dark:border-zinc-800/60 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[11px] font-medium text-zinc-600 dark:text-zinc-300">Offline-first Mode</span>
          </div>
          <span className="text-[10px] text-zinc-400">Local DB</span>
        </div>
      </div>
    </aside>
  )
}
