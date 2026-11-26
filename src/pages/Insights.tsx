import { useState, useMemo } from 'react'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer
} from 'recharts'
import {
  BarChart3, TrendingUp, TrendingDown, Calendar,
  PieChart as PieIcon, ShieldCheck, Download
} from 'lucide-react'
import { useStore } from '../store/useStore'
import { formatCurrency, toNPR, formatDate, startOfMonth } from '../lib/finance'

export default function Insights() {
  const {
    transactions,
    accounts,
    categories,
    budgets,
    savingsGoals,
    debts,
    theme
  } = useStore()

  const [timeRange, setTimeRange] = useState<'30days' | '6months' | 'all'>('30days')

  const gridColor = theme === 'dark' ? '#27272a' : '#e4e4e7'
  const textColor = theme === 'dark' ? '#a1a1aa' : '#71717a'

  // Chart 1: Income vs Expenses by Month (last 6 months)
  const monthlyComparisonData = useMemo(() => {
    const monthsMap: { [key: string]: { month: string; income: number; expense: number } } = {}
    const now = new Date()

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      const label = d.toLocaleDateString('en-US', { month: 'short' })
      monthsMap[key] = { month: label, income: 0, expense: 0 }
    }

    transactions.forEach(tx => {
      const d = new Date(tx.date)
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      if (monthsMap[key]) {
        if (tx.type === 'income') monthsMap[key].income += toNPR(tx.amount)
        else if (tx.type === 'expense') monthsMap[key].expense += toNPR(tx.amount)
      }
    })

    return Object.values(monthsMap)
  }, [transactions])

  // Chart 2: Category Spending Donut
  const categorySpendingData = useMemo(() => {
    const map: { [key: string]: { name: string; value: number; color: string } } = {}
    transactions
      .filter(t => t.type === 'expense')
      .forEach(tx => {
        const cat = categories.find(c => c.id === tx.categoryId)
        const name = cat?.name ?? 'Other'
        const color = cat?.color ?? '#71717a'
        if (!map[name]) map[name] = { name, value: 0, color }
        map[name].value += toNPR(tx.amount)
      })
    return Object.values(map).sort((a, b) => b.value - a.value).slice(0, 6)
  }, [transactions, categories])

  // Chart 3: Account Balance Distribution Donut
  const accountDistributionData = useMemo(() => {
    return accounts
      .filter(a => a.balance > 0)
      .map(a => ({
        name: a.name,
        value: toNPR(a.balance),
        color: a.color
      }))
  }, [accounts])

  // Chart 4: Essential vs Non-Essential Donut
  const essentialSpendingData = useMemo(() => {
    let essential = 0
    let nonEssential = 0
    transactions
      .filter(t => t.type === 'expense')
      .forEach(tx => {
        if (tx.isEssential) essential += toNPR(tx.amount)
        else nonEssential += toNPR(tx.amount)
      })

    return [
      { name: 'Essential Needs', value: essential, color: '#22c55e' },
      { name: 'Non-Essential Wants', value: nonEssential, color: '#f59e0b' }
    ].filter(d => d.value > 0)
  }, [transactions])

  // Chart 5: Daily Spending Trend (Last 14 days)
  const dailySpendingTrend = useMemo(() => {
    const daysMap: { [key: string]: { date: string; amount: number } } = {}
    const now = new Date()

    for (let i = 13; i >= 0; i--) {
      const d = new Date()
      d.setDate(now.getDate() - i)
      const key = d.toLocaleDateString('en-CA')
      const label = d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' })
      daysMap[key] = { date: label, amount: 0 }
    }

    transactions
      .filter(t => t.type === 'expense')
      .forEach(tx => {
        const key = new Date(tx.date).toLocaleDateString('en-CA')
        if (daysMap[key]) {
          daysMap[key].amount += toNPR(tx.amount)
        }
      })

    return Object.values(daysMap)
  }, [transactions])

  // Chart 6: Borrowed vs Lent Comparison
  const debtComparisonData = useMemo(() => {
    const totalBorrowed = debts.filter(d => d.type === 'borrowed').reduce((sum, d) => sum + toNPR(d.totalAmount - d.amountSettled), 0)
    const totalLent = debts.filter(d => d.type === 'lent').reduce((sum, d) => sum + toNPR(d.totalAmount - d.amountSettled), 0)

    return [
      { name: 'I Owe (Borrowed)', amount: totalBorrowed, fill: '#ef4444' },
      { name: 'Owed to Me (Lent)', amount: totalLent, fill: '#22c55e' }
    ]
  }, [debts])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Insights & Financial Reports
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
          Data-driven visualization of cash flow, categories, wealth distribution, and liabilities
        </p>
      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Income vs Expense Monthly */}
        <div className="financial-card p-5 space-y-4">
          <div>
            <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
              Income vs Expenses (6-Month Trend)
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">Monthly inflows vs cash outflows</p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyComparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="month" stroke={textColor} fontSize={11} />
                <YAxis stroke={textColor} fontSize={11} />
                <Tooltip
                  formatter={(val: any) => [`NPR ${val.toLocaleString()}`, '']}
                  contentStyle={{ backgroundColor: theme === 'dark' ? '#18181b' : '#fff', borderColor: gridColor, borderRadius: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Bar dataKey="income" name="Income" fill="#22c55e" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expense" name="Expense" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Daily Spending Line Chart */}
        <div className="financial-card p-5 space-y-4">
          <div>
            <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
              Daily Expense Velocity (Last 14 Days)
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">Day-by-day fluctuation in daily expenditure</p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailySpendingTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="date" stroke={textColor} fontSize={11} />
                <YAxis stroke={textColor} fontSize={11} />
                <Tooltip
                  formatter={(val: any) => [`NPR ${val.toLocaleString()}`, 'Expenses']}
                  contentStyle={{ backgroundColor: theme === 'dark' ? '#18181b' : '#fff', borderColor: gridColor, borderRadius: '12px' }}
                />
                <Area type="monotone" dataKey="amount" stroke="#ef4444" fill="#ef444430" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Category Spending Donut */}
        <div className="financial-card p-5 space-y-4">
          <div>
            <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
              Category Spending Distribution
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">Top expenditure categories</p>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            {categorySpendingData.length === 0 ? (
              <span className="text-xs text-zinc-400">No expenses recorded yet</span>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categorySpendingData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {categorySpendingData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: any) => [`NPR ${val.toLocaleString()}`, 'Spent']}
                    contentStyle={{ backgroundColor: theme === 'dark' ? '#18181b' : '#fff', borderColor: gridColor, borderRadius: '12px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Chart 4: Account Balance Breakdown */}
        <div className="financial-card p-5 space-y-4">
          <div>
            <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
              Account Liquidity Distribution
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">Where your liquid assets reside</p>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            {accountDistributionData.length === 0 ? (
              <span className="text-xs text-zinc-400">No positive balances available</span>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={accountDistributionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {accountDistributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: any) => [`NPR ${val.toLocaleString()}`, 'Balance']}
                    contentStyle={{ backgroundColor: theme === 'dark' ? '#18181b' : '#fff', borderColor: gridColor, borderRadius: '12px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Chart 5: Essential vs Non-Essential */}
        <div className="financial-card p-5 space-y-4">
          <div>
            <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
              Needs vs Wants (Essential vs Discretionary)
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">Budget discipline breakdown</p>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            {essentialSpendingData.length === 0 ? (
              <span className="text-xs text-zinc-400">No categorized spending yet</span>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={essentialSpendingData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {essentialSpendingData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: any) => [`NPR ${val.toLocaleString()}`, '']}
                    contentStyle={{ backgroundColor: theme === 'dark' ? '#18181b' : '#fff', borderColor: gridColor, borderRadius: '12px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Chart 6: Borrowed vs Lent */}
        <div className="financial-card p-5 space-y-4">
          <div>
            <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
              Outstanding Debt vs Receivables
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">Unsettled peer loans</p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={debtComparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="name" stroke={textColor} fontSize={11} />
                <YAxis stroke={textColor} fontSize={11} />
                <Tooltip
                  formatter={(val: any) => [`NPR ${val.toLocaleString()}`, '']}
                  contentStyle={{ backgroundColor: theme === 'dark' ? '#18181b' : '#fff', borderColor: gridColor, borderRadius: '12px' }}
                />
                <Bar dataKey="amount" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}
