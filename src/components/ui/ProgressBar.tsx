import { clamp } from '../../lib/finance'

interface ProgressBarProps {
  value: number
  max?: number
  className?: string
  colorClass?: string
  size?: 'sm' | 'md'
  animated?: boolean
}

export function ProgressBar({ value, max = 100, className = '', colorClass = 'bg-green-500', size = 'md', animated = false }: ProgressBarProps) {
  const pct = clamp((value / max) * 100, 0, 100)
  const heightClass = size === 'sm' ? 'h-1' : 'h-1.5'

  return (
    <div className={`w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden ${heightClass} ${className}`}>
      <div
        className={`${heightClass} rounded-full transition-all duration-500 ${colorClass} ${animated ? 'animate-pulse' : ''}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}
