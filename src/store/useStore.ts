import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { db, seedDefaultData } from '../db/database'
import type {
  Account, Category, Transaction, Debt, Budget,
  SavingsGoal, UpcomingPayment, NoSpendChallenge,
  AppSettings, FinancialSummary, TransactionWithDetails
} from '../types'
import {
  toPaisa, startOfDay, endOfDay, startOfMonth, endOfMonth,
  startOfWeek, generateId
} from '../lib/finance'
import { syncWidgetData } from '../lib/widgetBridge'

interface AppState {
  // Data
  accounts: Account[]
  categories: Category[]
  transactions: Transaction[]
  debts: Debt[]
  budgets: Budget[]
  savingsGoals: SavingsGoal[]
  upcomingPayments: UpcomingPayment[]
  challenges: NoSpendChallenge[]
  settings: AppSettings | null

  // UI state
  isLoading: boolean
  isInitialized: boolean
  theme: 'dark' | 'light'

  // Actions - Initialization
  initialize: () => Promise<void>
  setTheme: (theme: 'dark' | 'light') => void

  // Actions - Accounts
  loadAccounts: () => Promise<void>
  addAccount: (account: Omit<Account, 'id' | 'createdAt' | 'updatedAt'>) => Promise<string>
  updateAccount: (id: string, updates: Partial<Account>) => Promise<void>
  deleteAccount: (id: string) => Promise<void>
  adjustAccountBalance: (id: string, newBalance: number, reason: string) => Promise<void>

  // Actions - Transactions
  loadTransactions: () => Promise<void>
  addTransaction: (tx: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => Promise<string>
  updateTransaction: (id: string, updates: Partial<Transaction>) => Promise<void>
  deleteTransaction: (id: string) => Promise<void>

  // Actions - Transfers
  addTransfer: (fromAccountId: string, toAccountId: string, amount: number, description: string, date: number) => Promise<void>

  // Actions - Income
  addIncome: (amount: number, categoryId: string, accountId: string, date: number, description: string, notes?: string) => Promise<string>

  // Actions - Expense
  addExpense: (amount: number, categoryId: string, accountId: string, date: number, description: string, isEssential?: boolean, notes?: string) => Promise<string>

  // Actions - Debts
  loadDebts: () => Promise<void>
  addDebt: (debt: Omit<Debt, 'id' | 'createdAt' | 'updatedAt'>) => Promise<string>
  settleDebt: (debtId: string, amount: number, accountId: string, date: number) => Promise<void>
  updateDebt: (id: string, updates: Partial<Debt>) => Promise<void>
  deleteDebt: (id: string) => Promise<void>

  // Actions - Budgets
  loadBudgets: () => Promise<void>
  addBudget: (budget: Omit<Budget, 'id' | 'createdAt'>) => Promise<string>
  updateBudget: (id: string, updates: Partial<Budget>) => Promise<void>
  deleteBudget: (id: string) => Promise<void>

  // Actions - Savings Goals
  loadSavingsGoals: () => Promise<void>
  addSavingsGoal: (goal: Omit<SavingsGoal, 'id' | 'createdAt' | 'updatedAt'>) => Promise<string>
  contributeToGoal: (goalId: string, amount: number, accountId: string) => Promise<void>
  updateSavingsGoal: (id: string, updates: Partial<SavingsGoal>) => Promise<void>
  deleteSavingsGoal: (id: string) => Promise<void>

  // Actions - Upcoming Payments
  loadUpcomingPayments: () => Promise<void>
  addUpcomingPayment: (payment: Omit<UpcomingPayment, 'id' | 'createdAt'>) => Promise<string>
  markPaymentPaid: (id: string, accountId: string, date: number) => Promise<void>
  updateUpcomingPayment: (id: string, updates: Partial<UpcomingPayment>) => Promise<void>
  deleteUpcomingPayment: (id: string) => Promise<void>

  // Actions - Settings
  loadSettings: () => Promise<void>
  updateSettings: (updates: Partial<AppSettings>) => Promise<void>

  // Computed
  getFinancialSummary: () => FinancialSummary
  getTransactionsWithDetails: (limit?: number) => TransactionWithDetails[]
  getAccountById: (id: string) => Account | undefined
  getCategoryById: (id: string) => Category | undefined
}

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
  createdAt: Date.now(),
  updatedAt: Date.now(),
}

export const useStore = create<AppState>()((set, get) => ({
  accounts: [],
  categories: [],
  transactions: [],
  debts: [],
  budgets: [],
  savingsGoals: [],
  upcomingPayments: [],
  challenges: [],
  settings: null,
  isLoading: true,
  isInitialized: false,
  theme: 'dark',

  initialize: async () => {
    set({ isLoading: true })
    try {
      await seedDefaultData()

      const [accounts, categories, transactions, debts, budgets, savingsGoals, upcomingPayments, settings] = await Promise.all([
        db.accounts.orderBy('createdAt').toArray(),
        db.categories.toArray(),
        db.transactions.orderBy('date').reverse().toArray(),
        db.debts.orderBy('createdAt').reverse().toArray(),
        db.budgets.where('isActive').equals(1).toArray(),
        db.savingsGoals.orderBy('createdAt').toArray(),
        db.upcomingPayments.orderBy('dueDate').toArray(),
        db.settings.get('settings'),
      ])

      const resolvedSettings = settings ?? defaultSettings
      
      // Resolve theme
      let theme: 'dark' | 'light' = 'dark'
      if (resolvedSettings.theme === 'system') {
        theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
      } else {
        theme = resolvedSettings.theme
      }

      set({
        accounts,
        categories,
        transactions,
        debts,
        budgets,
        savingsGoals,
        upcomingPayments,
        settings: resolvedSettings,
        theme,
        isLoading: false,
        isInitialized: true,
      })

      // Apply theme to DOM
      get().setTheme(theme)

      // Sync data with mobile home widget
      syncWidgetData(get().getFinancialSummary(), accounts, get().getTransactionsWithDetails(5)).catch(() => {})
    } catch (error) {
      console.error('Failed to initialize store:', error)
      set({ isLoading: false, isInitialized: true })
    }
  },

  setTheme: (theme) => {
    set({ theme })
    if (theme === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  },

  loadAccounts: async () => {
    const accounts = await db.accounts.orderBy('createdAt').toArray()
    set({ accounts })
  },

  addAccount: async (accountData) => {
    const id = generateId('acc')
    const now = Date.now()
    const account: Account = { ...accountData, id, createdAt: now, updatedAt: now }
    await db.accounts.add(account)
    await get().loadAccounts()
    return id
  },

  updateAccount: async (id, updates) => {
    await db.accounts.update(id, { ...updates, updatedAt: Date.now() })
    await get().loadAccounts()
  },

  deleteAccount: async (id) => {
    await db.transaction('rw', [db.accounts, db.transactions], async () => {
      await db.accounts.delete(id)
      // Keep transaction history but orphan them
    })
    await get().loadAccounts()
  },

  adjustAccountBalance: async (id, newBalancePaisa, reason) => {
    const account = get().accounts.find(a => a.id === id)
    if (!account) return

    const diff = newBalancePaisa - account.balance
    if (diff === 0) return

    const now = Date.now()
    const txId = generateId('tx')
    const tx: Transaction = {
      id: txId,
      type: 'adjustment',
      amount: Math.abs(diff),
      accountId: id,
      date: now,
      description: `Balance adjustment: ${reason}`,
      notes: reason,
      createdAt: now,
      updatedAt: now,
    }

    await db.transaction('rw', [db.accounts, db.transactions], async () => {
      await db.accounts.update(id, { balance: newBalancePaisa, updatedAt: now })
      await db.transactions.add(tx)
    })

    await get().loadAccounts()
    await get().loadTransactions()
  },

  loadTransactions: async () => {
    const transactions = await db.transactions.orderBy('date').reverse().toArray()
    set({ transactions })
    syncWidgetData(get().getFinancialSummary(), get().accounts, get().getTransactionsWithDetails(5)).catch(() => {})
  },

  addTransaction: async (txData) => {
    const id = generateId('tx')
    const now = Date.now()
    const tx: Transaction = { ...txData, id, createdAt: now, updatedAt: now }
    await db.transactions.add(tx)
    await get().loadTransactions()
    return id
  },

  updateTransaction: async (id, updates) => {
    // Get the original transaction to reverse its effect
    const original = get().transactions.find(t => t.id === id)
    if (!original) return

    const now = Date.now()

    await db.transaction('rw', [db.transactions, db.accounts], async () => {
      // Reverse original account effect
      const account = await db.accounts.get(original.accountId)
      if (account) {
        let reversal = 0
        if (original.type === 'income') reversal = -original.amount
        else if (original.type === 'expense') reversal = original.amount
        if (reversal !== 0) {
          await db.accounts.update(account.id, { balance: account.balance + reversal, updatedAt: now })
        }
      }

      // Apply new values
      const newData = { ...updates, updatedAt: now }
      await db.transactions.update(id, newData)

      // Apply new account effect
      const updatedTx = { ...original, ...newData }
      const newAccount = await db.accounts.get(updatedTx.accountId)
      if (newAccount) {
        let effect = 0
        if (updatedTx.type === 'income') effect = updatedTx.amount
        else if (updatedTx.type === 'expense') effect = -updatedTx.amount
        if (effect !== 0) {
          await db.accounts.update(newAccount.id, { balance: newAccount.balance + effect, updatedAt: now })
        }
      }
    })

    await get().loadAccounts()
    await get().loadTransactions()
  },

  deleteTransaction: async (id) => {
    const tx = get().transactions.find(t => t.id === id)
    if (!tx) return

    const now = Date.now()

    await db.transaction('rw', [db.transactions, db.accounts], async () => {
      // Reverse the transaction's effect on account balance
      const account = await db.accounts.get(tx.accountId)
      if (account) {
        let reversal = 0
        if (tx.type === 'income') reversal = -tx.amount
        else if (tx.type === 'expense') reversal = tx.amount
        else if (tx.type === 'borrow') reversal = -tx.amount
        else if (tx.type === 'lend') reversal = tx.amount
        else if (tx.type === 'repay_borrow') reversal = tx.amount
        else if (tx.type === 'collect_lend') reversal = -tx.amount

        if (reversal !== 0) {
          await db.accounts.update(account.id, { balance: account.balance + reversal, updatedAt: now })
        }
      }

      // Handle transfer reversal
      if (tx.type === 'transfer' && tx.toAccountId) {
        const toAccount = await db.accounts.get(tx.toAccountId)
        if (toAccount) {
          await db.accounts.update(toAccount.id, { balance: toAccount.balance - tx.amount, updatedAt: now })
        }
      }

      await db.transactions.delete(id)
    })

    await get().loadAccounts()
    await get().loadTransactions()
  },

  addTransfer: async (fromAccountId, toAccountId, amount, description, date) => {
    const now = Date.now()
    const id = generateId('tx')

    await db.transaction('rw', [db.accounts, db.transactions], async () => {
      const fromAccount = await db.accounts.get(fromAccountId)
      const toAccount = await db.accounts.get(toAccountId)
      if (!fromAccount || !toAccount) throw new Error('Account not found')

      await db.accounts.update(fromAccountId, { balance: fromAccount.balance - amount, updatedAt: now })
      await db.accounts.update(toAccountId, { balance: toAccount.balance + amount, updatedAt: now })

      const tx: Transaction = {
        id,
        type: 'transfer',
        amount,
        accountId: fromAccountId,
        toAccountId,
        date,
        description,
        createdAt: now,
        updatedAt: now,
      }
      await db.transactions.add(tx)
    })

    await get().loadAccounts()
    await get().loadTransactions()
  },

  addIncome: async (amount, categoryId, accountId, date, description, notes) => {
    const id = generateId('tx')
    const now = Date.now()

    await db.transaction('rw', [db.accounts, db.transactions], async () => {
      const account = await db.accounts.get(accountId)
      if (!account) throw new Error('Account not found')

      await db.accounts.update(accountId, { balance: account.balance + amount, updatedAt: now })
      const tx: Transaction = {
        id,
        type: 'income',
        amount,
        accountId,
        categoryId,
        date,
        description,
        notes,
        createdAt: now,
        updatedAt: now,
      }
      await db.transactions.add(tx)
    })

    await get().loadAccounts()
    await get().loadTransactions()
    return id
  },

  addExpense: async (amount, categoryId, accountId, date, description, isEssential = false, notes) => {
    const id = generateId('tx')
    const now = Date.now()

    await db.transaction('rw', [db.accounts, db.transactions], async () => {
      const account = await db.accounts.get(accountId)
      if (!account) throw new Error('Account not found')

      await db.accounts.update(accountId, { balance: account.balance - amount, updatedAt: now })
      const tx: Transaction = {
        id,
        type: 'expense',
        amount,
        accountId,
        categoryId,
        date,
        description,
        isEssential,
        notes,
        createdAt: now,
        updatedAt: now,
      }
      await db.transactions.add(tx)
    })

    await get().loadAccounts()
    await get().loadTransactions()
    return id
  },

  loadDebts: async () => {
    const debts = await db.debts.orderBy('createdAt').reverse().toArray()
    set({ debts })
  },

  addDebt: async (debtData) => {
    const id = generateId('debt')
    const now = Date.now()
    const debt: Debt = { ...debtData, id, createdAt: now, updatedAt: now }

    await db.transaction('rw', [db.debts, db.accounts, db.transactions], async () => {
      await db.debts.add(debt)

      const account = await db.accounts.get(debt.accountId)
      if (account) {
        const balanceChange = debt.type === 'borrowed' ? debt.totalAmount : -debt.totalAmount
        await db.accounts.update(debt.accountId, { balance: account.balance + balanceChange, updatedAt: now })

        const txId = generateId('tx')
        const tx: Transaction = {
          id: txId,
          type: debt.type === 'borrowed' ? 'borrow' : 'lend',
          amount: debt.totalAmount,
          accountId: debt.accountId,
          date: debt.dateBorrowed,
          description: `${debt.type === 'borrowed' ? 'Borrowed from' : 'Lent to'} ${debt.personName}`,
          notes: debt.reason,
          debtId: id,
          createdAt: now,
          updatedAt: now,
        }
        await db.transactions.add(tx)
      }
    })

    await get().loadDebts()
    await get().loadAccounts()
    await get().loadTransactions()
    return id
  },

  settleDebt: async (debtId, amount, accountId, date) => {
    const debt = get().debts.find(d => d.id === debtId)
    if (!debt) return

    const now = Date.now()
    const newSettled = debt.amountSettled + amount
    const isFullySettled = newSettled >= debt.totalAmount

    await db.transaction('rw', [db.debts, db.accounts, db.transactions], async () => {
      await db.debts.update(debtId, {
        amountSettled: newSettled,
        isSettled: isFullySettled,
        updatedAt: now,
      })

      const account = await db.accounts.get(accountId)
      if (account) {
        const balanceChange = debt.type === 'borrowed' ? -amount : amount
        await db.accounts.update(accountId, { balance: account.balance + balanceChange, updatedAt: now })

        const txId = generateId('tx')
        const tx: Transaction = {
          id: txId,
          type: debt.type === 'borrowed' ? 'repay_borrow' : 'collect_lend',
          amount,
          accountId,
          date,
          description: `${debt.type === 'borrowed' ? 'Repaid to' : 'Collected from'} ${debt.personName}`,
          debtId,
          createdAt: now,
          updatedAt: now,
        }
        await db.transactions.add(tx)
      }
    })

    await get().loadDebts()
    await get().loadAccounts()
    await get().loadTransactions()
  },

  updateDebt: async (id, updates) => {
    await db.debts.update(id, { ...updates, updatedAt: Date.now() })
    await get().loadDebts()
  },

  deleteDebt: async (id) => {
    await db.debts.delete(id)
    await get().loadDebts()
  },

  loadBudgets: async () => {
    const budgets = await db.budgets.toArray()
    set({ budgets })
  },

  addBudget: async (budgetData) => {
    const id = generateId('budget')
    const now = Date.now()
    const budget: Budget = { ...budgetData, id, createdAt: now }
    await db.budgets.add(budget)
    await get().loadBudgets()
    return id
  },

  updateBudget: async (id, updates) => {
    await db.budgets.update(id, updates)
    await get().loadBudgets()
  },

  deleteBudget: async (id) => {
    await db.budgets.delete(id)
    await get().loadBudgets()
  },

  loadSavingsGoals: async () => {
    const savingsGoals = await db.savingsGoals.orderBy('createdAt').toArray()
    set({ savingsGoals })
  },

  addSavingsGoal: async (goalData) => {
    const id = generateId('goal')
    const now = Date.now()
    const goal: SavingsGoal = { ...goalData, id, createdAt: now, updatedAt: now }
    await db.savingsGoals.add(goal)
    await get().loadSavingsGoals()
    return id
  },

  contributeToGoal: async (goalId, amount, accountId) => {
    const goal = get().savingsGoals.find(g => g.id === goalId)
    if (!goal) return

    const now = Date.now()

    await db.transaction('rw', [db.savingsGoals, db.accounts, db.transactions], async () => {
      const newSaved = goal.savedAmount + amount
      const isCompleted = newSaved >= goal.targetAmount
      await db.savingsGoals.update(goalId, {
        savedAmount: newSaved,
        status: isCompleted ? 'completed' : 'active',
        updatedAt: now,
      })

      // Don't deduct from account if goal has its own account
      if (!goal.accountId || goal.accountId === accountId) {
        const account = await db.accounts.get(accountId)
        if (account) {
          await db.accounts.update(accountId, { balance: account.balance - amount, updatedAt: now })
        }
      }

      const txId = generateId('tx')
      const tx: Transaction = {
        id: txId,
        type: 'expense', // savings contribution tracked as expense for cash flow
        amount,
        accountId,
        date: now,
        description: `Savings contribution: ${goal.name}`,
        goalId,
        isEssential: true,
        createdAt: now,
        updatedAt: now,
      }
      await db.transactions.add(tx)
    })

    await get().loadSavingsGoals()
    await get().loadAccounts()
    await get().loadTransactions()
  },

  updateSavingsGoal: async (id, updates) => {
    await db.savingsGoals.update(id, { ...updates, updatedAt: Date.now() })
    await get().loadSavingsGoals()
  },

  deleteSavingsGoal: async (id) => {
    await db.savingsGoals.delete(id)
    await get().loadSavingsGoals()
  },

  loadUpcomingPayments: async () => {
    const upcomingPayments = await db.upcomingPayments.orderBy('dueDate').toArray()
    set({ upcomingPayments })
  },

  addUpcomingPayment: async (paymentData) => {
    const id = generateId('pay')
    const now = Date.now()
    const payment: UpcomingPayment = { ...paymentData, id, createdAt: now }
    await db.upcomingPayments.add(payment)
    await get().loadUpcomingPayments()
    return id
  },

  markPaymentPaid: async (id, accountId, date) => {
    const payment = get().upcomingPayments.find(p => p.id === id)
    if (!payment) return

    const now = Date.now()

    await db.transaction('rw', [db.upcomingPayments, db.accounts, db.transactions], async () => {
      await db.upcomingPayments.update(id, { isPaid: true, paidDate: date, updatedAt: now } as any)

      const account = await db.accounts.get(accountId)
      if (account) {
        await db.accounts.update(accountId, { balance: account.balance - payment.amount, updatedAt: now })
      }

      const txId = generateId('tx')
      const tx: Transaction = {
        id: txId,
        type: 'expense',
        amount: payment.amount,
        accountId,
        categoryId: payment.categoryId,
        date,
        description: `Payment: ${payment.name}`,
        isEssential: true,
        createdAt: now,
        updatedAt: now,
      }
      await db.transactions.add(tx)
    })

    await get().loadUpcomingPayments()
    await get().loadAccounts()
    await get().loadTransactions()
  },

  updateUpcomingPayment: async (id, updates) => {
    await db.upcomingPayments.update(id, updates)
    await get().loadUpcomingPayments()
  },

  deleteUpcomingPayment: async (id) => {
    await db.upcomingPayments.delete(id)
    await get().loadUpcomingPayments()
  },

  loadSettings: async () => {
    const settings = await db.settings.get('settings')
    if (settings) set({ settings })
  },

  updateSettings: async (updates) => {
    const now = Date.now()
    const current = get().settings ?? defaultSettings
    const newSettings = { ...current, ...updates, updatedAt: now }
    await db.settings.put(newSettings)
    set({ settings: newSettings })

    // Apply theme change
    if (updates.theme) {
      let theme: 'dark' | 'light' = 'dark'
      if (updates.theme === 'system') {
        theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
      } else {
        theme = updates.theme
      }
      get().setTheme(theme)
    }
  },

  getFinancialSummary: () => {
    const { accounts, transactions } = get()
    const now = Date.now()
    const monthStart = startOfMonth()
    const monthEnd = endOfMonth()
    const dayStart = startOfDay()
    const dayEnd = endOfDay()

    const includedAccounts = accounts.filter(a => a.includeInTotal)
    const totalBalance = includedAccounts.reduce((sum, a) => sum + a.balance, 0)
    const cashBalance = accounts.filter(a => a.type === 'cash').reduce((sum, a) => sum + a.balance, 0)
    const bankBalance = accounts.filter(a => a.type === 'bank').reduce((sum, a) => sum + a.balance, 0)
    const esewaBalance = accounts.filter(a => a.type === 'esewa').reduce((sum, a) => sum + a.balance, 0)
    const khaltiBalance = accounts.filter(a => a.type === 'khalti').reduce((sum, a) => sum + a.balance, 0)
    const otherBalance = accounts.filter(a => !['cash', 'bank', 'esewa', 'khalti'].includes(a.type)).reduce((sum, a) => sum + a.balance, 0)

    const monthTxs = transactions.filter(t => t.date >= monthStart && t.date <= monthEnd)
    const dayTxs = transactions.filter(t => t.date >= dayStart && t.date <= dayEnd)

    const incomeThisMonth = monthTxs.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0)
    const expensesThisMonth = monthTxs.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)
    const todayExpenses = dayTxs.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)
    const todayIncome = dayTxs.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0)

    const { debts } = get()
    const totalBorrowed = debts.filter(d => d.type === 'borrowed').reduce((sum, d) => sum + d.totalAmount, 0)
    const totalBorrowedRemaining = debts.filter(d => d.type === 'borrowed' && !d.isSettled).reduce((sum, d) => sum + (d.totalAmount - d.amountSettled), 0)
    const totalLent = debts.filter(d => d.type === 'lent').reduce((sum, d) => sum + d.totalAmount, 0)
    const totalLentRemaining = debts.filter(d => d.type === 'lent' && !d.isSettled).reduce((sum, d) => sum + (d.totalAmount - d.amountSettled), 0)

    const actualSavings = incomeThisMonth - expensesThisMonth
    const spendableBalance = totalBalance - totalBorrowedRemaining

    return {
      totalBalance,
      cashBalance,
      bankBalance,
      esewaBalance,
      khaltiBalance,
      otherBalance,
      incomeThisMonth,
      expensesThisMonth,
      actualSavings,
      spendableBalance,
      totalBorrowed,
      totalBorrowedRemaining,
      totalLent,
      totalLentRemaining,
      todayExpenses,
      todayIncome,
    }
  },

  getTransactionsWithDetails: (limit) => {
    const { transactions, accounts, categories, debts } = get()
    const txs = limit ? transactions.slice(0, limit) : transactions
    return txs.map(tx => ({
      ...tx,
      account: accounts.find(a => a.id === tx.accountId),
      toAccount: tx.toAccountId ? accounts.find(a => a.id === tx.toAccountId) : undefined,
      category: tx.categoryId ? categories.find(c => c.id === tx.categoryId) : undefined,
      debt: tx.debtId ? debts.find(d => d.id === tx.debtId) : undefined,
    }))
  },

  getAccountById: (id) => {
    return get().accounts.find(a => a.id === id)
  },

  getCategoryById: (id) => {
    return get().categories.find(c => c.id === id)
  },
}))
