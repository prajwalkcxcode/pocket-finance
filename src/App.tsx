import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useStore } from './store/useStore'
import Layout from './components/layout/Layout'

// Lazy load pages for better performance
import { lazy, Suspense } from 'react'

const Dashboard = lazy(() => import('./pages/Dashboard'))
const Transactions = lazy(() => import('./pages/Transactions'))
const Income = lazy(() => import('./pages/Income'))
const Expenses = lazy(() => import('./pages/Expenses'))
const Accounts = lazy(() => import('./pages/Accounts'))
const Budgets = lazy(() => import('./pages/Budgets'))
const MoneyPlanner = lazy(() => import('./pages/MoneyPlanner'))
const Savings = lazy(() => import('./pages/Savings'))
const Debts = lazy(() => import('./pages/Debts'))
const Payments = lazy(() => import('./pages/Payments'))
const Insights = lazy(() => import('./pages/Insights'))
const Advice = lazy(() => import('./pages/Advice'))
const Challenge = lazy(() => import('./pages/Challenge'))
const AffordabilityChecker = lazy(() => import('./pages/AffordabilityChecker'))
const Settings = lazy(() => import('./pages/Settings'))
const Backup = lazy(() => import('./pages/Backup'))
const WidgetPage = lazy(() => import('./pages/WidgetPage'))

function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-zinc-200 dark:border-zinc-700 border-t-zinc-900 dark:border-t-zinc-100 rounded-full animate-spin" />
        <span className="text-sm text-zinc-500 dark:text-zinc-400">Loading...</span>
      </div>
    </div>
  )
}

function AppInitializer({ children }: { children: React.ReactNode }) {
  const { initialize, isInitialized, isLoading, theme } = useStore()

  useEffect(() => {
    initialize()
  }, [initialize])

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [theme])

  if (isLoading || !isInitialized) {
    return (
      <div className="min-h-screen bg-stone-50 dark:bg-zinc-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-zinc-900 dark:bg-white flex items-center justify-center">
            <span className="text-white dark:text-zinc-900 font-bold text-xl">p.</span>
          </div>
          <div className="w-6 h-6 border-2 border-zinc-200 dark:border-zinc-700 border-t-zinc-900 dark:border-t-zinc-100 rounded-full animate-spin" />
        </div>
      </div>
    )
  }

  return <>{children}</>
}

export default function App() {
  return (
    <AppInitializer>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={
            <Suspense fallback={<PageLoader />}>
              <Dashboard />
            </Suspense>
          } />
          <Route path="transactions" element={
            <Suspense fallback={<PageLoader />}>
              <Transactions />
            </Suspense>
          } />
          <Route path="income" element={
            <Suspense fallback={<PageLoader />}>
              <Income />
            </Suspense>
          } />
          <Route path="expenses" element={
            <Suspense fallback={<PageLoader />}>
              <Expenses />
            </Suspense>
          } />
          <Route path="accounts" element={
            <Suspense fallback={<PageLoader />}>
              <Accounts />
            </Suspense>
          } />
          <Route path="budgets" element={
            <Suspense fallback={<PageLoader />}>
              <Budgets />
            </Suspense>
          } />
          <Route path="planner" element={
            <Suspense fallback={<PageLoader />}>
              <MoneyPlanner />
            </Suspense>
          } />
          <Route path="savings" element={
            <Suspense fallback={<PageLoader />}>
              <Savings />
            </Suspense>
          } />
          <Route path="debts" element={
            <Suspense fallback={<PageLoader />}>
              <Debts />
            </Suspense>
          } />
          <Route path="payments" element={
            <Suspense fallback={<PageLoader />}>
              <Payments />
            </Suspense>
          } />
          <Route path="insights" element={
            <Suspense fallback={<PageLoader />}>
              <Insights />
            </Suspense>
          } />
          <Route path="advice" element={
            <Suspense fallback={<PageLoader />}>
              <Advice />
            </Suspense>
          } />
          <Route path="challenge" element={
            <Suspense fallback={<PageLoader />}>
              <Challenge />
            </Suspense>
          } />
          <Route path="affordability" element={
            <Suspense fallback={<PageLoader />}>
              <AffordabilityChecker />
            </Suspense>
          } />
          <Route path="settings" element={
            <Suspense fallback={<PageLoader />}>
              <Settings />
            </Suspense>
          } />
          <Route path="backup" element={
            <Suspense fallback={<PageLoader />}>
              <Backup />
            </Suspense>
          } />
          <Route path="widget" element={
            <Suspense fallback={<PageLoader />}>
              <WidgetPage />
            </Suspense>
          } />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </AppInitializer>
  )
}
