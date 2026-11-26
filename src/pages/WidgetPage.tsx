import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Smartphone, ArrowLeft, Download, CheckCircle,
  HelpCircle, RefreshCw, Layout, Layers, ShieldCheck
} from 'lucide-react'
import { MobileWidgetCard } from '../components/ui/MobileWidgetCard'
import { useStore } from '../store/useStore'
import { formatCurrency } from '../lib/finance'

export default function WidgetPage() {
  const { accounts, getFinancialSummary } = useStore()
  const summary = getFinancialSummary()
  const [activeTab, setActiveTab] = useState<'preview' | 'install'>('preview')
  const [installedNotice, setInstalledNotice] = useState(false)

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors"
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
          Mobile Widget Suite
        </span>
      </div>

      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Mobile Widget
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Instant glanceable view of your total money, daily safe spending, and 1-tap fast transaction logging.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-zinc-200 dark:border-zinc-800">
        <button
          onClick={() => setActiveTab('preview')}
          className={`pb-2.5 px-4 text-xs font-semibold border-b-2 transition-colors ${
            activeTab === 'preview'
              ? 'border-zinc-900 dark:border-zinc-100 text-zinc-900 dark:text-zinc-100'
              : 'border-transparent text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300'
          }`}
        >
          Interactive Widget
        </button>
        <button
          onClick={() => setActiveTab('install')}
          className={`pb-2.5 px-4 text-xs font-semibold border-b-2 transition-colors ${
            activeTab === 'install'
              ? 'border-zinc-900 dark:border-zinc-100 text-zinc-900 dark:text-zinc-100'
              : 'border-transparent text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300'
          }`}
        >
          Android Home Screen Setup
        </button>
      </div>

      {activeTab === 'preview' ? (
        <div className="space-y-6">
          {/* Live Mobile Widget Preview */}
          <div className="p-4 sm:p-6 rounded-3xl bg-zinc-100/80 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800/80 flex flex-col items-center">
            <div className="w-full max-w-md">
              <MobileWidgetCard initialSize="medium" showControls={true} />
            </div>
          </div>

          {/* Quick Explanation */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="financial-card space-y-1.5">
              <span className="w-6 h-6 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center text-xs font-bold">
                1
              </span>
              <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">Live Balance</h4>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                Calculates total cash, bank, eSewa, and Khalti in real-time with zero lag.
              </p>
            </div>

            <div className="financial-card space-y-1.5">
              <span className="w-6 h-6 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center text-xs font-bold">
                2
              </span>
              <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">Daily Guardrail</h4>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                Dynamically limits daily spending based on your upcoming bills and allowance date.
              </p>
            </div>

            <div className="financial-card space-y-1.5">
              <span className="w-6 h-6 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center text-xs font-bold">
                3
              </span>
              <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">1-Tap Fast Entry</h4>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                Record an expense or payment in 3 seconds directly without navigating through menus.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Native Android Widget Instructions */}
          <div className="financial-card space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 flex items-center justify-center">
                <Smartphone size={20} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  Android Native Home Screen Widget
                </h3>
                <p className="text-xs text-zinc-400">
                  Built with Jetpack Compose Glance (Small 2x1, Medium 4x2, Large 4x3)
                </p>
              </div>
            </div>

            <div className="space-y-3 pt-2 text-xs text-zinc-600 dark:text-zinc-300">
              <div className="flex items-start gap-3 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/60 dark:border-zinc-700/60">
                <span className="w-5 h-5 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-bold text-[10px] flex items-center justify-center shrink-0">
                  1
                </span>
                <div>
                  <p className="font-semibold text-zinc-900 dark:text-zinc-100">Install as PWA or Android APK</p>
                  <p className="text-[11px] text-zinc-400 mt-0.5">
                    On Chrome on your phone, open the menu (three dots) and tap <strong>"Add to Home Screen"</strong> or <strong>"Install App"</strong>.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/60 dark:border-zinc-700/60">
                <span className="w-5 h-5 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-bold text-[10px] flex items-center justify-center shrink-0">
                  2
                </span>
                <div>
                  <p className="font-semibold text-zinc-900 dark:text-zinc-100">Long-press on Android Home Screen</p>
                  <p className="text-[11px] text-zinc-400 mt-0.5">
                    Touch and hold any empty space on your phone's home screen, then tap <strong>Widgets</strong>.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/60 dark:border-zinc-700/60">
                <span className="w-5 h-5 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-bold text-[10px] flex items-center justify-center shrink-0">
                  3
                </span>
                <div>
                  <p className="font-semibold text-zinc-900 dark:text-zinc-100">Select "pocket." and Drag to Screen</p>
                  <p className="text-[11px] text-zinc-400 mt-0.5">
                    Choose between <strong>Compact</strong>, <strong>Overview</strong>, or <strong>Full Ledger</strong> widget layout.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
