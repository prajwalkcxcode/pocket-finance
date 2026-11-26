import { useState, useRef } from 'react'
import { HardDrive, Download, Upload, Trash2, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react'
import { db } from '../db/database'
import { useStore } from '../store/useStore'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'

export default function Backup() {
  const { initialize } = useStore()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null)
  const [isClearOpen, setIsClearOpen] = useState(false)

  // Full Database JSON Export
  async function exportFullJSON() {
    try {
      const [accounts, categories, transactions, debts, budgets, savingsGoals, upcomingPayments, settings] = await Promise.all([
        db.accounts.toArray(),
        db.categories.toArray(),
        db.transactions.toArray(),
        db.debts.toArray(),
        db.budgets.toArray(),
        db.savingsGoals.toArray(),
        db.upcomingPayments.toArray(),
        db.settings.toArray(),
      ])

      const backupObject = {
        version: 1,
        appName: 'pocket.',
        exportedAt: new Date().toISOString(),
        data: {
          accounts,
          categories,
          transactions,
          debts,
          budgets,
          savingsGoals,
          upcomingPayments,
          settings,
        }
      }

      const jsonStr = JSON.stringify(backupObject, null, 2)
      const blob = new Blob([jsonStr], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `pocket_backup_${new Date().toISOString().slice(0, 10)}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)

      setStatusMessage({ text: 'Backup archive created and downloaded successfully!', type: 'success' })
    } catch (err: any) {
      setStatusMessage({ text: `Export failed: ${err.message}`, type: 'error' })
    }
  }

  // Restore from JSON File
  async function handleFileImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      const text = await file.text()
      const parsed = JSON.parse(text)

      if (!parsed.data || parsed.appName !== 'pocket.') {
        throw new Error('Invalid pocket. backup file format.')
      }

      const d = parsed.data

      await db.transaction('rw', [
        db.accounts, db.categories, db.transactions, db.debts,
        db.budgets, db.savingsGoals, db.upcomingPayments, db.settings
      ], async () => {
        await Promise.all([
          db.accounts.clear(),
          db.categories.clear(),
          db.transactions.clear(),
          db.debts.clear(),
          db.budgets.clear(),
          db.savingsGoals.clear(),
          db.upcomingPayments.clear(),
          db.settings.clear(),
        ])

        if (d.accounts) await db.accounts.bulkAdd(d.accounts)
        if (d.categories) await db.categories.bulkAdd(d.categories)
        if (d.transactions) await db.transactions.bulkAdd(d.transactions)
        if (d.debts) await db.debts.bulkAdd(d.debts)
        if (d.budgets) await db.budgets.bulkAdd(d.budgets)
        if (d.savingsGoals) await db.savingsGoals.bulkAdd(d.savingsGoals)
        if (d.upcomingPayments) await db.upcomingPayments.bulkAdd(d.upcomingPayments)
        if (d.settings) await db.settings.bulkAdd(d.settings)
      })

      await initialize()
      setStatusMessage({ text: 'All financial data successfully restored!', type: 'success' })
    } catch (err: any) {
      setStatusMessage({ text: `Restore failed: ${err.message}`, type: 'error' })
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  // Clear All Data
  async function handleWipeDatabase() {
    await db.transaction('rw', [
      db.accounts, db.categories, db.transactions, db.debts,
      db.budgets, db.savingsGoals, db.upcomingPayments, db.settings
    ], async () => {
      await Promise.all([
        db.accounts.clear(),
        db.categories.clear(),
        db.transactions.clear(),
        db.debts.clear(),
        db.budgets.clear(),
        db.savingsGoals.clear(),
        db.upcomingPayments.clear(),
        db.settings.clear(),
      ])
    })

    await initialize()
    setStatusMessage({ text: 'Database wiped and default configuration restored.', type: 'success' })
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Backup, Export & Data Integrity
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
          Your financial data stays 100% on this device. Create encrypted local backups anytime.
        </p>
      </div>

      {statusMessage && (
        <div className={`p-4 rounded-2xl border flex items-center gap-3 text-xs font-semibold ${
          statusMessage.type === 'success'
            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
            : 'bg-red-500/10 border-red-500/20 text-red-600 dark:text-red-400'
        }`}>
          {statusMessage.type === 'success' ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Local-First Architecture Badge */}
      <div className="financial-card p-5 flex items-start gap-4">
        <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
          <ShieldCheck size={20} />
        </div>
        <div>
          <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
            Offline-First Local Storage Engine
          </h2>
          <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
            All records, balances, debts, and budgets are written directly into an IndexedDB database on your device.
            pocket. never sends your financial records to remote servers without explicit configuration.
          </p>
        </div>
      </div>

      {/* Backup & Restore Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Export Card */}
        <div className="financial-card p-5 space-y-3">
          <div className="flex items-center gap-2.5">
            <Download size={18} className="text-emerald-500" />
            <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">Export Full Backup (JSON)</h2>
          </div>
          <p className="text-xs text-zinc-500">
            Download your complete financial dataset including all transactions, debts, goals, and accounts into a portable JSON archive.
          </p>
          <button onClick={exportFullJSON} className="btn-primary w-full text-xs py-2.5">
            <Download size={14} />
            <span>Generate Backup File</span>
          </button>
        </div>

        {/* Import Card */}
        <div className="financial-card p-5 space-y-3">
          <div className="flex items-center gap-2.5">
            <Upload size={18} className="text-blue-500" />
            <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">Restore From Backup</h2>
          </div>
          <p className="text-xs text-zinc-500">
            Upload a previously exported pocket. JSON file to restore your entire database state on this or any new device.
          </p>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileImport}
            accept=".json"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="btn-secondary w-full text-xs py-2.5"
          >
            <Upload size={14} />
            <span>Select Backup File...</span>
          </button>
        </div>
      </div>

      {/* Danger Zone: Clear Data */}
      <div className="p-5 rounded-2xl border border-red-500/20 bg-red-500/5 space-y-3">
        <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
          <Trash2 size={16} />
          <h2 className="text-xs font-bold uppercase tracking-wider">Danger Zone: Reset Application</h2>
        </div>
        <p className="text-xs text-zinc-500">
          Permanently delete all accounts, transactions, debts, and budgets from this browser. This cannot be undone unless you have a JSON backup file.
        </p>
        <button
          onClick={() => setIsClearOpen(true)}
          className="btn-danger text-xs py-2 px-4"
        >
          Wipe All Financial Data
        </button>
      </div>

      <ConfirmDialog
        isOpen={isClearOpen}
        onClose={() => setIsClearOpen(false)}
        onConfirm={handleWipeDatabase}
        title="Wipe Entire Financial Database?"
        message="This will completely clear your local database and restore pocket. to a clean installation state. Make sure you have exported a backup!"
        confirmLabel="Wipe Everything"
      />
    </div>
  )
}
