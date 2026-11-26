import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react'
import { formatCurrency } from '../../lib/finance'
import { motion } from 'framer-motion'

interface StatCardProps {
  title: string
  amount: number
  icon?: LucideIcon
  iconColor?: string
  iconBg?: string
  trend?: { value: number; label: string }
  subtitle?: string
  size?: 'sm' | 'md' | 'lg'
  onClick?: () => void
}

export function StatCard({ title, amount, icon: Icon, iconColor = 'text-zinc-500', iconBg = 'bg-zinc-100 dark:bg-zinc-800', trend, subtitle, size = 'md', onClick }: StatCardProps) {
  const isPositive = trend ? trend.value >= 0 : true

  return (
    <motion.div
      className={`financial-card ${onClick ? 'cursor-pointer hover:border-zinc-300 dark:hover:border-zinc-700 transition-all duration-200' : ''}`}
      whileHover={onClick ? { scale: 1.01 } : {}}
      onClick={onClick}
    >
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">{title}</span>
        {Icon && (
          <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${iconBg}`}>
            <Icon size={16} className={iconColor} />
          </div>
        )}
      </div>
      <div className="mb-1">
        <span className={`font-bold tracking-tight text-zinc-900 dark:text-zinc-50 ${size === 'lg' ? 'text-3xl' : size === 'sm' ? 'text-lg' : 'text-2xl'}`}>
          {formatCurrency(amount)}
        </span>
      </div>
      {(trend || subtitle) && (
        <div className="flex items-center gap-1.5 mt-1">
          {trend && (
            <>
              {isPositive ? (
                <TrendingUp size={12} className="text-green-500" />
              ) : (
                <TrendingDown size={12} className="text-red-400" />
              )}
              <span className={`text-xs font-medium ${isPositive ? 'text-green-500' : 'text-red-400'}`}>
                {isPositive ? '+' : ''}{trend.value}%
              </span>
              <span className="text-xs text-zinc-400 dark:text-zinc-500">{trend.label}</span>
            </>
          )}
          {subtitle && !trend && (
            <span className="text-xs text-zinc-400 dark:text-zinc-500">{subtitle}</span>
          )}
        </div>
      )}
    </motion.div>
  )
}
