// Core financial types for pocket.

export type TransactionType = 'income' | 'expense' | 'transfer' | 'borrow' | 'lend' | 'repay_borrow' | 'collect_lend' | 'adjustment'

export type AccountType = 'cash' | 'bank' | 'esewa' | 'khalti' | 'wallet' | 'savings' | 'other'

export type BudgetPeriod = 'daily' | 'weekly' | 'monthly' | 'custom'

export type DebtType = 'borrowed' | 'lent'

export type GoalStatus = 'active' | 'completed' | 'paused'

export type ChallengeStatus = 'active' | 'completed' | 'failed'

export interface Account {
  id: string
  name: string
  type: AccountType
  balance: number          // stored in paisa (1 NPR = 100 paisa) for integer math
  color: string
  icon: string
  isDefault: boolean
  includeInTotal: boolean  // false for savings accounts tracked separately
  createdAt: number
  updatedAt: number
  notes?: string
}

export interface Category {
  id: string
  name: string
  icon: string
  color: string
  type: 'expense' | 'income' | 'both'
  isDefault: boolean
  isArchived: boolean
}

export interface Transaction {
  id: string
  type: TransactionType
  amount: number           // in paisa
  accountId: string
  toAccountId?: string     // for transfers
  categoryId?: string
  date: number             // unix timestamp ms
  description: string
  notes?: string
  isEssential?: boolean
  debtId?: string          // links to Debt record
  goalId?: string          // links to SavingsGoal
  createdAt: number
  updatedAt: number
}

export interface Debt {
  id: string
  type: DebtType
  personName: string
  totalAmount: number      // in paisa
  amountSettled: number    // in paisa
  accountId: string        // account involved
  dateBorrowed: number
  expectedReturnDate?: number
  reason?: string
  notes?: string
  isSettled: boolean
  createdAt: number
  updatedAt: number
}

export interface Budget {
  id: string
  name: string
  period: BudgetPeriod
  amount: number           // in paisa
  categoryIds: string[]    // empty = all categories
  startDate: number
  endDate?: number         // for custom budgets
  warnAt50: boolean
  warnAt75: boolean
  warnAt90: boolean
  isActive: boolean
  createdAt: number
}

export interface SavingsGoal {
  id: string
  name: string
  targetAmount: number     // in paisa
  savedAmount: number      // in paisa
  accountId?: string       // dedicated savings account
  targetDate?: number
  status: GoalStatus
  icon: string
  color: string
  createdAt: number
  updatedAt: number
}

export interface UpcomingPayment {
  id: string
  name: string
  amount: number           // in paisa
  dueDate: number
  accountId: string
  categoryId?: string
  isRecurring: boolean
  recurringFrequency?: 'daily' | 'weekly' | 'monthly' | 'yearly'
  isPaid: boolean
  paidDate?: number
  notes?: string
  createdAt: number
}

export interface MoneyPlanner {
  id: string
  currentBalance: number
  nextIncomeDate?: number
  nextIncomeAmount?: number
  emergencyReserve: number
  savingsAllocation: number
  flexibleBalance: number  // computed
  dailySafeSpend: number   // computed
  createdAt: number
  updatedAt: number
}

export interface NoSpendChallenge {
  id: string
  name: string
  startDate: number
  endDate: number
  status: ChallengeStatus
  targetAmount: number     // planned spend to avoid
  savedAmount: number      // actual saved
  allowedCategories: string[] // essential category IDs allowed
  createdAt: number
}

export interface AppSettings {
  id: 'settings'
  theme: 'dark' | 'light' | 'system'
  currency: string
  currencySymbol: string
  locale: string
  monthStartDay: number
  weekStartDay: 0 | 1
  defaultAccountId?: string
  notifications: boolean
  budgetWarnings: boolean
  backupReminders: boolean
  createdAt: number
  updatedAt: number
}

// Computed/derived types (not stored in DB)

export interface AccountSummary extends Account {
  spentThisMonth: number
  receivedThisMonth: number
  transactionCount: number
}

export interface FinancialSummary {
  totalBalance: number
  cashBalance: number
  bankBalance: number
  esewaBalance: number
  khaltiBalance: number
  otherBalance: number
  incomeThisMonth: number
  expensesThisMonth: number
  actualSavings: number
  spendableBalance: number
  totalBorrowed: number
  totalBorrowedRemaining: number
  totalLent: number
  totalLentRemaining: number
  todayExpenses: number
  todayIncome: number
}

export interface BudgetProgress extends Budget {
  spent: number
  remaining: number
  percentage: number
  status: 'safe' | 'warn50' | 'warn75' | 'warn90' | 'exceeded'
}

export interface TransactionWithDetails extends Transaction {
  account?: Account
  toAccount?: Account
  category?: Category
  debt?: Debt
}

export type AffordabilityResult = 'green' | 'yellow' | 'red'

export interface AffordabilityCheck {
  result: AffordabilityResult
  amount: number
  currentBalance: number
  spendableBalance: number
  recommendation: string
  details: string[]
}
