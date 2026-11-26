interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'green' | 'red' | 'amber' | 'blue' | 'purple'
  size?: 'sm' | 'md'
}

const variantClasses = {
  default: 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400',
  green: 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400',
  red: 'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400',
  amber: 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400',
  blue: 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
  purple: 'bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400',
}

export function Badge({ children, variant = 'default', size = 'sm' }: BadgeProps) {
  const sizeClass = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-2.5 py-1'
  return (
    <span className={`inline-flex items-center rounded-full font-medium ${sizeClass} ${variantClasses[variant]}`}>
      {children}
    </span>
  )
}
