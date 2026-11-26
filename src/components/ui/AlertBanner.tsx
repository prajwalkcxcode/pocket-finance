import { Info, AlertTriangle, XCircle, CheckCircle2, X } from 'lucide-react'

type AlertType = 'info' | 'warning' | 'danger' | 'success'

interface AlertBannerProps {
  message: string
  type: AlertType
  onDismiss?: () => void
}

const styles: Record<AlertType, { bg: string; border: string; text: string; icon: string }> = {
  info: {
    bg: 'bg-blue-50 dark:bg-blue-900/20',
    border: 'border-blue-200 dark:border-blue-800',
    text: 'text-blue-800 dark:text-blue-300',
    icon: 'text-blue-500 dark:text-blue-400',
  },
  warning: {
    bg: 'bg-amber-50 dark:bg-amber-900/20',
    border: 'border-amber-200 dark:border-amber-800',
    text: 'text-amber-800 dark:text-amber-300',
    icon: 'text-amber-500 dark:text-amber-400',
  },
  danger: {
    bg: 'bg-red-50 dark:bg-red-900/20',
    border: 'border-red-200 dark:border-red-800',
    text: 'text-red-800 dark:text-red-300',
    icon: 'text-red-500 dark:text-red-400',
  },
  success: {
    bg: 'bg-green-50 dark:bg-green-900/20',
    border: 'border-green-200 dark:border-green-800',
    text: 'text-green-800 dark:text-green-300',
    icon: 'text-green-500 dark:text-green-400',
  },
}

const icons: Record<AlertType, React.ComponentType<{ size?: number; className?: string }>> = {
  info: Info,
  warning: AlertTriangle,
  danger: XCircle,
  success: CheckCircle2,
}

export function AlertBanner({ message, type, onDismiss }: AlertBannerProps) {
  const s = styles[type]
  const Icon = icons[type]

  return (
    <div className={`flex items-start gap-3 rounded-xl border px-4 py-3 ${s.bg} ${s.border}`}>
      <Icon size={16} className={`mt-0.5 flex-shrink-0 ${s.icon}`} />
      <p className={`text-sm flex-1 ${s.text}`}>{message}</p>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className={`flex-shrink-0 p-0.5 rounded hover:opacity-70 transition-opacity ${s.text}`}
          aria-label="Dismiss"
        >
          <X size={14} />
        </button>
      )}
    </div>
  )
}
