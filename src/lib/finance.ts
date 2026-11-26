// Financial calculation utilities
// All amounts in paisa (1 NPR = 100 paisa) for precise integer arithmetic

/**
 * Convert NPR to paisa for storage
 */
export function toPaisa(npr: number): number {
  return Math.round(npr * 100)
}

/**
 * Convert paisa to NPR for display
 */
export function toNPR(paisa: number): number {
  return paisa / 100
}

/**
 * Format paisa amount as NPR currency string
 */
export function formatCurrency(paisa: number, symbol = 'NPR'): string {
  const npr = paisa / 100
  const formatted = Math.abs(npr).toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })
  if (paisa < 0) return `-${symbol} ${formatted}`
  return `${symbol} ${formatted}`
}

/**
 * Format paisa amount as compact string (e.g. 1.2k, 2.5L)
 */
export function formatCompact(paisa: number, symbol = 'NPR'): string {
  const npr = Math.abs(paisa / 100)
  let formatted: string

  if (npr >= 100000) {
    formatted = `${(npr / 100000).toFixed(1)}L`
  } else if (npr >= 1000) {
    formatted = `${(npr / 1000).toFixed(1)}k`
  } else {
    formatted = npr.toFixed(0)
  }

  const prefix = paisa < 0 ? '-' : ''
  return `${prefix}${symbol} ${formatted}`
}

/**
 * Safe add amounts (all in paisa)
 */
export function addAmounts(...amounts: number[]): number {
  return amounts.reduce((sum, a) => sum + a, 0)
}

/**
 * Calculate percentage safely
 */
export function percentage(part: number, total: number): number {
  if (total === 0) return 0
  return Math.min(100, Math.round((part / total) * 100))
}

/**
 * Get start of day in milliseconds
 */
export function startOfDay(date: Date = new Date()): number {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

/**
 * Get end of day in milliseconds
 */
export function endOfDay(date: Date = new Date()): number {
  const d = new Date(date)
  d.setHours(23, 59, 59, 999)
  return d.getTime()
}

/**
 * Get start of current month
 */
export function startOfMonth(date: Date = new Date()): number {
  const d = new Date(date.getFullYear(), date.getMonth(), 1, 0, 0, 0, 0)
  return d.getTime()
}

/**
 * Get end of current month
 */
export function endOfMonth(date: Date = new Date()): number {
  const d = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999)
  return d.getTime()
}

/**
 * Get start of current week (Monday)
 */
export function startOfWeek(date: Date = new Date()): number {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1) // Monday
  d.setDate(diff)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

/**
 * Days remaining until a target date
 */
export function daysUntil(targetMs: number): number {
  const now = Date.now()
  const diff = targetMs - now
  if (diff <= 0) return 0
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

/**
 * Days elapsed since a date
 */
export function daysSince(dateMs: number): number {
  const now = Date.now()
  const diff = now - dateMs
  if (diff <= 0) return 0
  return Math.floor(diff / (1000 * 60 * 60 * 24))
}

/**
 * Calculate recommended daily spending
 */
export function calcDailySpend(flexibleBalance: number, daysRemaining: number): number {
  if (daysRemaining <= 0) return 0
  return Math.floor(flexibleBalance / daysRemaining)
}

/**
 * Generate a unique ID
 */
export function generateId(prefix = 'id'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
}

/**
 * Format a date for display
 */
export function formatDate(ms: number, format: 'short' | 'medium' | 'long' | 'relative' = 'medium'): string {
  const date = new Date(ms)
  const now = new Date()
  
  if (format === 'relative') {
    const diffMs = now.getTime() - date.getTime()
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
    
    if (diffDays === 0) {
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
      if (diffHours === 0) {
        const diffMins = Math.floor(diffMs / (1000 * 60))
        if (diffMins < 1) return 'Just now'
        return `${diffMins}m ago`
      }
      return `${diffHours}h ago`
    }
    if (diffDays === 1) return 'Yesterday'
    if (diffDays < 7) return `${diffDays}d ago`
    if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`
    return `${Math.floor(diffDays / 30)}mo ago`
  }

  if (format === 'short') {
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
  }

  if (format === 'long') {
    return date.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  }

  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

/**
 * Format time for display
 */
export function formatTime(ms: number): string {
  return new Date(ms).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
}

/**
 * Get color class based on percentage
 */
export function budgetStatusColor(percentage: number): string {
  if (percentage >= 100) return 'text-red-500 dark:text-red-400'
  if (percentage >= 90) return 'text-red-400 dark:text-red-400'
  if (percentage >= 75) return 'text-amber-500 dark:text-amber-400'
  if (percentage >= 50) return 'text-yellow-500 dark:text-yellow-400'
  return 'text-green-500 dark:text-green-400'
}

/**
 * Get progress bar color based on percentage
 */
export function budgetProgressColor(pct: number): string {
  if (pct >= 100) return 'bg-red-500'
  if (pct >= 90) return 'bg-red-400'
  if (pct >= 75) return 'bg-amber-500'
  if (pct >= 50) return 'bg-yellow-400'
  return 'bg-green-500'
}

/**
 * Clamp a value between min and max
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}
