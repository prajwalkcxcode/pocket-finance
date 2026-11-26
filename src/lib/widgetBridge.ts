import { Capacitor } from '@capacitor/core'
import type { FinancialSummary, Account, TransactionWithDetails } from '../types'

export interface WidgetSyncPayload {
  totalBalance: number
  todaySpending: number
  dailySafeSpend: number
  spendableBalance: number
  nextAllowanceDays: number
  cashBalance: number
  bankBalance: number
  esewaBalance: number
  khaltiBalance: number
  weeklyBudgetPct: number
  recentTransactions: Array<{
    description: string
    amountPaisa: number
    isIncome: boolean
    accountName: string
  }>
}

export async function syncWidgetData(
  summary: FinancialSummary,
  accounts: Account[],
  recentTransactions: TransactionWithDetails[]
): Promise<void> {
  const cashAcc = accounts.find(a => a.type === 'cash')
  const bankAcc = accounts.find(a => a.type === 'bank')
  const esewaAcc = accounts.find(a => a.name.toLowerCase().includes('esewa'))
  const khaltiAcc = accounts.find(a => a.name.toLowerCase().includes('khalti'))

  const daysInMonth = 30
  const currentDay = new Date().getDate()
  const remainingDays = Math.max(1, daysInMonth - currentDay)
  const dailySafeSpend = Math.max(0, Math.floor(summary.spendableBalance / remainingDays))

  const payload: WidgetSyncPayload = {
    totalBalance: summary.totalBalance,
    todaySpending: summary.todayExpenses,
    dailySafeSpend,
    spendableBalance: summary.spendableBalance,
    nextAllowanceDays: remainingDays,
    cashBalance: cashAcc ? cashAcc.balance : 0,
    bankBalance: bankAcc ? bankAcc.balance : 0,
    esewaBalance: esewaAcc ? esewaAcc.balance : 0,
    khaltiBalance: khaltiAcc ? khaltiAcc.balance : 0,
    weeklyBudgetPct: 0,
    recentTransactions: recentTransactions.slice(0, 3).map(tx => ({
      description: tx.description,
      amountPaisa: tx.amount,
      isIncome: tx.type === 'income',
      accountName: tx.account?.name ?? 'Account',
    })),
  }

  // Also cache in localStorage for web widget access
  try {
    localStorage.setItem('pocket_widget_data', JSON.stringify(payload))
  } catch (e) {
    // Ignore storage quota
  }

  // If running inside Capacitor on Android, call native bridge
  if (Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android') {
    try {
      const { Plugins } = Capacitor as any
      if (Plugins?.PocketWidget?.updateWidgetData) {
        await Plugins.PocketWidget.updateWidgetData(payload)
      }
    } catch (err) {
      console.warn('Native widget sync error:', err)
    }
  }
}
