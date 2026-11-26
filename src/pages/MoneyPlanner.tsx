import { useState, useMemo } from 'react'
import { Compass, AlertTriangle, CheckCircle2, TrendingDown, ArrowRight, ShieldCheck, Calendar, Sliders } from 'lucide-react'
import { useStore } from '../store/useStore'
import { formatCurrency, toPaisa, toNPR, daysUntil } from '../lib/finance'

export default function MoneyPlanner() {
  const {
    getFinancialSummary,
    upcomingPayments,
    savingsGoals,
    debts
  } = useStore()

  const summary = getFinancialSummary()

  // Calculate upcoming unpaid essential bills
  const reservedForBillsPaisa = useMemo(() => {
    return upcomingPayments
      .filter(p => !p.isPaid)
      .reduce((sum, p) => sum + p.amount, 0)
  }, [upcomingPayments])

  // Savings allocation targets
  const totalSavingsTargetPaisa = useMemo(() => {
    return savingsGoals
      .filter(g => g.status === 'active')
      .reduce((sum, g) => sum + Math.max(0, g.targetAmount - g.savedAmount), 0)
  }, [savingsGoals])

  // Planner inputs
  const [nextIncomeDateStr, setNextIncomeDateStr] = useState(() => {
    const d = new Date()
    d.setDate(d.getDate() + 14) // default 14 days from now
    return d.toISOString().slice(0, 10)
  })
  const [expectedAllowance, setExpectedAllowance] = useState('15000')
  const [emergencyReserve, setEmergencyReserve] = useState('2000')
  const [plannedSavings, setPlannedSavings] = useState('3000')

  // Scenario Simulator states
  const [scenarioExtraSpend, setScenarioExtraSpend] = useState('500')
  const [scenarioDelayDays, setScenarioDelayDays] = useState('3')
  const [scenarioSaveReduction, setScenarioSaveReduction] = useState('200')

  // Core Calculations
  const nextIncomeMs = new Date(nextIncomeDateStr).getTime()
  const daysRemaining = Math.max(1, daysUntil(nextIncomeMs))

  const emergencyReservePaisa = toPaisa(parseFloat(emergencyReserve) || 0)
  const plannedSavingsPaisa = toPaisa(parseFloat(plannedSavings) || 0)

  // Flexible Spending Balance = Actual Available - Reserved for Upcoming Bills - Emergency Reserve - Planned Savings
  const flexibleSpendingPaisa = Math.max(
    0,
    summary.totalBalance - reservedForBillsPaisa - emergencyReservePaisa - plannedSavingsPaisa
  )

  const dailySafeSpendPaisa = Math.floor(flexibleSpendingPaisa / daysRemaining)
  const weeklySafeSpendPaisa = dailySafeSpendPaisa * 7

  // Scenario 1: Spend Extra Today
  const extraSpendPaisa = toPaisa(parseFloat(scenarioExtraSpend) || 0)
  const simDailyAfterSpend = Math.max(0, Math.floor((flexibleSpendingPaisa - extraSpendPaisa) / daysRemaining))

  // Scenario 2: Income Delayed
  const delayDaysNum = parseInt(scenarioDelayDays) || 0
  const simDailyDelayed = Math.max(0, Math.floor(flexibleSpendingPaisa / (daysRemaining + delayDaysNum)))

  // Scenario 3: Reduce Daily Spending
  const reducePaisa = toPaisa(parseFloat(scenarioSaveReduction) || 0)
  const totalSavedWithReduction = reducePaisa * daysRemaining

  // Health Assessment
  const healthStatus: 'healthy' | 'tight' | 'critical' = useMemo(() => {
    if (flexibleSpendingPaisa <= 0 || dailySafeSpendPaisa < toPaisa(100)) return 'critical'
    if (dailySafeSpendPaisa < toPaisa(300)) return 'tight'
    return 'healthy'
  }, [flexibleSpendingPaisa, dailySafeSpendPaisa])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Money Planner — Make It Last
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
          Dynamic budgeting engine to guarantee your money lasts until your next allowance
        </p>
      </div>

      {/* Primary Result Banner */}
      <div className={`p-6 rounded-3xl border text-white relative overflow-hidden shadow-xl ${
        healthStatus === 'healthy'
          ? 'bg-zinc-900 border-zinc-800'
          : healthStatus === 'tight'
          ? 'bg-amber-950/80 border-amber-800/80'
          : 'bg-red-950/80 border-red-800/80'
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
              <Compass size={15} />
              <span>Recommended Daily Spending Cap</span>
            </div>
            <div className="text-3xl sm:text-5xl font-black tracking-tight mt-1">
              {formatCurrency(dailySafeSpendPaisa)}
              <span className="text-base sm:text-lg font-normal text-zinc-400"> / day</span>
            </div>
            <p className="text-xs text-zinc-300 mt-2">
              If you stick to this daily limit, you will reach your next income on{' '}
              <strong className="text-white">{nextIncomeDateStr}</strong> ({daysRemaining} days remaining) with all bills and savings intact.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-800/60 border border-zinc-700/50 min-w-[200px]">
            <div className="text-xs text-zinc-400 font-medium">Safe Weekly Allowance</div>
            <div className="text-2xl font-bold text-white mt-1">
              {formatCurrency(weeklySafeSpendPaisa)}
            </div>
            <div className="text-[11px] text-zinc-400 mt-1">
              Flexible balance: {formatCurrency(flexibleSpendingPaisa)}
            </div>
          </div>
        </div>
      </div>

      {/* Allocation Breakdown Bar */}
      <div className="financial-card p-5 space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
          How Every Rupee is Partitioned
        </h2>
        <div className="w-full h-3 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden flex">
          {summary.totalBalance > 0 && (
            <>
              <div
                className="bg-red-500 h-full"
                style={{ width: `${(reservedForBillsPaisa / summary.totalBalance) * 100}%` }}
                title="Reserved for bills"
              />
              <div
                className="bg-amber-500 h-full"
                style={{ width: `${(emergencyReservePaisa / summary.totalBalance) * 100}%` }}
                title="Emergency reserve"
              />
              <div
                className="bg-blue-500 h-full"
                style={{ width: `${(plannedSavingsPaisa / summary.totalBalance) * 100}%` }}
                title="Planned savings"
              />
              <div
                className="bg-emerald-500 h-full"
                style={{ width: `${(flexibleSpendingPaisa / summary.totalBalance) * 100}%` }}
                title="Flexible spendable"
              />
            </>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
            <div>
              <span className="text-zinc-400 block">Upcoming Bills:</span>
              <span className="font-semibold">{formatCurrency(reservedForBillsPaisa)}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <div>
              <span className="text-zinc-400 block">Emergency Fund:</span>
              <span className="font-semibold">{formatCurrency(emergencyReservePaisa)}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
            <div>
              <span className="text-zinc-400 block">Goal Savings:</span>
              <span className="font-semibold">{formatCurrency(plannedSavingsPaisa)}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <div>
              <span className="text-zinc-400 block">Flexible Spend:</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">{formatCurrency(flexibleSpendingPaisa)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Planning Controls Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Core Planner Parameters */}
        <div className="financial-card space-y-4 p-5">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <Calendar size={16} />
            <span>Income & Target Dates</span>
          </h2>

          <div>
            <label className="label-field">Next Allowance / Salary Date</label>
            <input
              type="date"
              value={nextIncomeDateStr}
              onChange={(e) => setNextIncomeDateStr(e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label className="label-field">Expected Next Allowance (NPR)</label>
            <input
              type="number"
              value={expectedAllowance}
              onChange={(e) => setExpectedAllowance(e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label className="label-field">Protected Emergency Cushion (NPR)</label>
            <input
              type="number"
              value={emergencyReserve}
              onChange={(e) => setEmergencyReserve(e.target.value)}
              className="input-field"
            />
            <span className="text-[10px] text-zinc-400">Untouchable safety cushion for medical or emergency needs</span>
          </div>

          <div>
            <label className="label-field">Goal Savings Target for Period (NPR)</label>
            <input
              type="number"
              value={plannedSavings}
              onChange={(e) => setPlannedSavings(e.target.value)}
              className="input-field"
            />
          </div>
        </div>

        {/* What-If Scenarios Engine */}
        <div className="financial-card space-y-4 p-5">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <Sliders size={16} />
            <span>Interactive "What-If" Scenarios</span>
          </h2>

          {/* Scenario 1 */}
          <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200/60 dark:border-zinc-800/60 space-y-2">
            <div className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
              Scenario A: What if I spend extra today?
            </div>
            <div className="flex items-center gap-3">
              <input
                type="number"
                value={scenarioExtraSpend}
                onChange={(e) => setScenarioExtraSpend(e.target.value)}
                className="input-field text-xs py-1.5 w-28"
                placeholder="NPR"
              />
              <div className="text-xs text-zinc-500">
                Daily cap drops to <strong className="text-zinc-900 dark:text-zinc-100">{formatCurrency(simDailyAfterSpend)}</strong>
              </div>
            </div>
          </div>

          {/* Scenario 2 */}
          <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200/60 dark:border-zinc-800/60 space-y-2">
            <div className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
              Scenario B: What if my allowance is delayed?
            </div>
            <div className="flex items-center gap-3">
              <input
                type="number"
                value={scenarioDelayDays}
                onChange={(e) => setScenarioDelayDays(e.target.value)}
                className="input-field text-xs py-1.5 w-28"
                placeholder="Days"
              />
              <div className="text-xs text-zinc-500">
                Daily cap stretches to <strong className="text-zinc-900 dark:text-zinc-100">{formatCurrency(simDailyDelayed)}</strong>
              </div>
            </div>
          </div>

          {/* Scenario 3 */}
          <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200/60 dark:border-zinc-800/60 space-y-2">
            <div className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
              Scenario C: If I cut unnecessary spending by:
            </div>
            <div className="flex items-center gap-3">
              <input
                type="number"
                value={scenarioSaveReduction}
                onChange={(e) => setScenarioSaveReduction(e.target.value)}
                className="input-field text-xs py-1.5 w-28"
                placeholder="NPR/day"
              />
              <div className="text-xs text-zinc-500">
                You will amass an extra <strong className="text-emerald-500">{formatCurrency(totalSavedWithReduction)}</strong>!
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
