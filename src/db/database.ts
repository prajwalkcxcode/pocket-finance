import Dexie, { Table } from 'dexie'
import type {
  Account,
  Category,
  Transaction,
  Debt,
  Budget,
  SavingsGoal,
  UpcomingPayment,
  NoSpendChallenge,
  AppSettings,
} from '../types'

export class PocketDatabase extends Dexie {
  accounts!: Table<Account>
  categories!: Table<Category>
  transactions!: Table<Transaction>
  debts!: Table<Debt>
  budgets!: Table<Budget>
  savingsGoals!: Table<SavingsGoal>
  upcomingPayments!: Table<UpcomingPayment>
  challenges!: Table<NoSpendChallenge>
  settings!: Table<AppSettings>

  constructor() {
    super('pocket_v1')

    this.version(1).stores({
      accounts: 'id, type, createdAt',
      categories: 'id, type, isDefault',
      transactions: 'id, type, accountId, toAccountId, categoryId, date, debtId, goalId, createdAt',
      debts: 'id, type, personName, isSettled, createdAt',
      budgets: 'id, period, isActive, createdAt',
      savingsGoals: 'id, status, createdAt',
      upcomingPayments: 'id, dueDate, isPaid, createdAt',
      challenges: 'id, status, createdAt',
      settings: 'id',
    })
  }
}

export const db = new PocketDatabase()

// Seed default data for a new installation
export async function seedDefaultData(): Promise<void> {
  const existingAccounts = await db.accounts.count()
  if (existingAccounts > 0) return // Already seeded

  const now = Date.now()

  // Default accounts
  const defaultAccounts: Account[] = [
    {
      id: 'acc_cash',
      name: 'Cash in Hand',
      type: 'cash',
      balance: 0,
      color: '#22c55e',
      icon: 'Banknote',
      isDefault: true,
      includeInTotal: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'acc_bank',
      name: 'Bank Account',
      type: 'bank',
      balance: 0,
      color: '#3b82f6',
      icon: 'Building2',
      isDefault: false,
      includeInTotal: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'acc_esewa',
      name: 'eSewa',
      type: 'esewa',
      balance: 0,
      color: '#10b981',
      icon: 'Smartphone',
      isDefault: false,
      includeInTotal: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'acc_khalti',
      name: 'Khalti',
      type: 'khalti',
      balance: 0,
      color: '#8b5cf6',
      icon: 'Wallet',
      isDefault: false,
      includeInTotal: true,
      createdAt: now,
      updatedAt: now,
    },
  ]

  // Default expense categories
  const defaultCategories: Category[] = [
    { id: 'cat_food', name: 'Food & Snacks', icon: 'Utensils', color: '#f97316', type: 'expense', isDefault: true, isArchived: false },
    { id: 'cat_transport', name: 'Transportation', icon: 'Bus', color: '#3b82f6', type: 'expense', isDefault: true, isArchived: false },
    { id: 'cat_education', name: 'College & Education', icon: 'GraduationCap', color: '#8b5cf6', type: 'expense', isDefault: true, isArchived: false },
    { id: 'cat_mobile', name: 'Mobile & Internet', icon: 'Wifi', color: '#06b6d4', type: 'expense', isDefault: true, isArchived: false },
    { id: 'cat_shopping', name: 'Shopping', icon: 'ShoppingBag', color: '#ec4899', type: 'expense', isDefault: true, isArchived: false },
    { id: 'cat_personal', name: 'Personal Care', icon: 'Sparkles', color: '#f59e0b', type: 'expense', isDefault: true, isArchived: false },
    { id: 'cat_entertainment', name: 'Entertainment', icon: 'Tv', color: '#6366f1', type: 'expense', isDefault: true, isArchived: false },
    { id: 'cat_social', name: 'Socializing & Friends', icon: 'Users', color: '#d97706', type: 'expense', isDefault: true, isArchived: false },
    { id: 'cat_gifts', name: 'Gifts', icon: 'Gift', color: '#e11d48', type: 'expense', isDefault: true, isArchived: false },
    { id: 'cat_health', name: 'Health', icon: 'Heart', color: '#10b981', type: 'expense', isDefault: true, isArchived: false },
    { id: 'cat_subscriptions', name: 'Subscriptions', icon: 'RefreshCw', color: '#0ea5e9', type: 'expense', isDefault: true, isArchived: false },
    { id: 'cat_other_expense', name: 'Other', icon: 'MoreHorizontal', color: '#6b7280', type: 'expense', isDefault: true, isArchived: false },
    // Income categories
    { id: 'cat_allowance', name: 'Allowance', icon: 'Landmark', color: '#22c55e', type: 'income', isDefault: true, isArchived: false },
    { id: 'cat_freelance', name: 'Freelancing', icon: 'Laptop', color: '#3b82f6', type: 'income', isDefault: true, isArchived: false },
    { id: 'cat_gift_income', name: 'Gift Received', icon: 'Gift', color: '#a855f7', type: 'income', isDefault: true, isArchived: false },
    { id: 'cat_other_income', name: 'Other Income', icon: 'Plus', color: '#6b7280', type: 'income', isDefault: true, isArchived: false },
  ]

  // Default settings
  const defaultSettings: AppSettings = {
    id: 'settings',
    theme: 'system',
    currency: 'NPR',
    currencySymbol: 'NPR',
    locale: 'en-NP',
    monthStartDay: 1,
    weekStartDay: 1,
    notifications: true,
    budgetWarnings: true,
    backupReminders: true,
    createdAt: now,
    updatedAt: now,
  }

  await db.transaction('rw', [db.accounts, db.categories, db.settings], async () => {
    await db.accounts.bulkAdd(defaultAccounts)
    await db.categories.bulkAdd(defaultCategories)
    await db.settings.put(defaultSettings)
  })
}
