import { useState, useMemo } from 'react'
import { Flame, Plus, CheckCircle2, AlertCircle, Trophy, Calendar, Sparkles } from 'lucide-react'
import { useStore } from '../store/useStore'
import { formatCurrency, toPaisa, daysUntil, formatDate } from '../lib/finance'

export default function Challenge() {
  const { transactions } = useStore()

  // Local storage persisted state for challenge
  const [activeChallenge, setActiveChallenge] = useState<{
    durationDays: number
    startDate: number
    targetDailySavings: number // in paisa
  } | null>(() => {
    const saved = localStorage.getItem('pocket_challenge')
    return saved ? JSON.parse(saved) : null
  })

  const [selectedDuration, setSelectedDuration] = useState<number>(7)
  const [dailySavingsEstimate, setDailySavingsEstimate] = useState<string>('300')

  // Calculate stats
  const challengeStats = useMemo(() => {
    if (!activeChallenge) return null

    const startMs = activeChallenge.startDate
    const now = Date.now()
    const daysElapsed = Math.min(
      activeChallenge.durationDays,
      Math.max(0, Math.floor((now - startMs) / (24 * 60 * 60 * 1000)))
    )

    // Check non-essential transactions since start
    const nonEssentialTxs = transactions.filter(
      t => t.type === 'expense' && !t.isEssential && t.date >= startMs
    )

    const totalFailedSpend = nonEssentialTxs.reduce((sum, t) => sum + t.amount, 0)
    const expectedSavings = activeChallenge.targetDailySavings * daysElapsed
    const actualSaved = Math.max(0, expectedSavings - totalFailedSpend)

    const isCompleted = daysElapsed >= activeChallenge.durationDays
    const daysRemaining = Math.max(0, activeChallenge.durationDays - daysElapsed)

    return {
      daysElapsed,
      daysRemaining,
      totalFailedSpend,
      actualSaved,
      isCompleted,
      progressPct: Math.round((daysElapsed / activeChallenge.durationDays) * 100)
    }
  }, [activeChallenge, transactions])

  function startChallenge() {
    const targetDailyPaisa = toPaisa(parseFloat(dailySavingsEstimate) || 300)
    const challenge = {
      durationDays: selectedDuration,
      startDate: Date.now(),
      targetDailySavings: targetDailyPaisa
    }
    setActiveChallenge(challenge)
    localStorage.setItem('pocket_challenge', JSON.stringify(challenge))
  }

  function resetChallenge() {
    setActiveChallenge(null)
    localStorage.removeItem('pocket_challenge')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          No-Spend Challenge
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
          Eliminate impulse spending and build unbreakable financial discipline
        </p>
      </div>

      {!activeChallenge ? (
        /* Configuration Screen */
        <div className="financial-card p-6 space-y-6 max-w-xl mx-auto">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-3xl bg-amber-500/10 text-amber-500 mx-auto flex items-center justify-center">
              <Flame size={28} />
            </div>
            <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
              Start a Zero Discretionary Spending Challenge
            </h2>
            <p className="text-xs text-zinc-500 max-w-sm mx-auto">
              Essential expenses (meals, bus fare, tuition) are allowed. Fast food, clothes, snacks, and unplanned wants are locked.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="label-field">Choose Challenge Duration</label>
              <div className="grid grid-cols-4 gap-2">
                {[3, 7, 14, 30].map(days => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => setSelectedDuration(days)}
                    className={`py-3 rounded-2xl text-xs font-bold border transition-all ${
                      selectedDuration === days
                        ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-900'
                        : 'bg-zinc-50 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700'
                    }`}
                  >
                    {days} Days
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="label-field">Estimated Daily Impulse Savings (NPR)</label>
              <input
                type="number"
                value={dailySavingsEstimate}
                onChange={(e) => setDailySavingsEstimate(e.target.value)}
                className="input-field text-base font-semibold"
                placeholder="300"
              />
              <span className="text-[11px] text-zinc-400 mt-1 block">
                Estimated total savings: <strong>{formatCurrency(toPaisa((parseFloat(dailySavingsEstimate) || 0) * selectedDuration))}</strong>
              </span>
            </div>

            <button onClick={startChallenge} className="btn-primary w-full py-3">
              <Flame size={16} />
              <span>Begin {selectedDuration}-Day Challenge</span>
            </button>
          </div>
        </div>
      ) : (
        /* Active Challenge Dashboard */
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-zinc-900 text-white border border-zinc-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
                <Flame size={18} />
                <span>{activeChallenge.durationDays}-Day Challenge Active</span>
              </div>
              <span className="text-xs text-zinc-400">
                Started {formatDate(activeChallenge.startDate, 'short')}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
              <div>
                <span className="text-xs text-zinc-400">Net Money Saved So Far</span>
                <div className="text-4xl font-black text-emerald-400 mt-0.5">
                  {challengeStats && formatCurrency(challengeStats.actualSaved)}
                </div>
              </div>

              <div className="text-left sm:text-right">
                <span className="text-xs text-zinc-400">Days Remaining</span>
                <div className="text-2xl font-bold text-white mt-0.5">
                  {challengeStats?.daysRemaining} days left
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-1">
              <div className="w-full bg-zinc-800 h-2.5 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                  style={{ width: `${challengeStats?.progressPct}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] text-zinc-400">
                <span>Day {challengeStats?.daysElapsed} of {activeChallenge.durationDays}</span>
                <span>{challengeStats?.progressPct}% Complete</span>
              </div>
            </div>
          </div>

          <div className="financial-card p-5 flex items-center justify-between">
            <div>
              <h3 className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">Reset or Exit Challenge</h3>
              <p className="text-[11px] text-zinc-400">Cancel current streak and reconfigure options.</p>
            </div>
            <button onClick={resetChallenge} className="btn-secondary text-xs py-2 px-3">
              Abandon Challenge
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
