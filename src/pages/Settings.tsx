import { useState } from 'react'
import {
  Settings as SettingsIcon, Sun, Moon, Laptop, Palette,
  Coins, Bell, Shield, Plus, Trash2, Check
} from 'lucide-react'
import { useStore } from '../store/useStore'
import { db } from '../db/database'
import { Modal } from '../components/ui/Modal'
import { CategoryIcon } from '../components/ui/CategoryIcon'
import type { Category } from '../types'

export default function Settings() {
  const {
    settings,
    updateSettings,
    categories,
    theme,
    setTheme
  } = useStore()

  const [isAddCatOpen, setIsAddCatOpen] = useState(false)
  const [newCatName, setNewCatName] = useState('')
  const [newCatType, setNewCatType] = useState<'expense' | 'income'>('expense')
  const [newCatColor, setNewCatColor] = useState('#3b82f6')
  const [newCatIcon, setNewCatIcon] = useState('Tag')

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault()
    if (!newCatName.trim()) return

    const newCategory: Category = {
      id: `cat_custom_${Date.now()}`,
      name: newCatName.trim(),
      icon: newCatIcon,
      color: newCatColor,
      type: newCatType,
      isDefault: false,
      isArchived: false
    }

    await db.categories.add(newCategory)
    // Refresh categories in store
    const updated = await db.categories.toArray()
    useStore.setState({ categories: updated })

    setNewCatName('')
    setIsAddCatOpen(false)
  }

  async function handleDeleteCategory(id: string) {
    await db.categories.delete(id)
    const updated = await db.categories.toArray()
    useStore.setState({ categories: updated })
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Preferences & Settings
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
          Customize currency symbols, theme appearance, and financial categories
        </p>
      </div>

      {/* Theme & Display */}
      <div className="financial-card p-5 space-y-4">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
          <Palette size={16} />
          <span>Appearance & Design Theme</span>
        </h2>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setTheme('dark')}
            className={`p-3.5 rounded-2xl border flex items-center gap-3 transition-all ${
              theme === 'dark'
                ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-900'
                : 'bg-zinc-50 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700'
            }`}
          >
            <Moon size={18} />
            <div className="text-left">
              <div className="text-xs font-bold">Deep Charcoal Dark</div>
              <div className="text-[10px] opacity-70">Low-strain night palette</div>
            </div>
          </button>

          <button
            onClick={() => setTheme('light')}
            className={`p-3.5 rounded-2xl border flex items-center gap-3 transition-all ${
              theme === 'light'
                ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-900'
                : 'bg-zinc-50 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700'
            }`}
          >
            <Sun size={18} />
            <div className="text-left">
              <div className="text-xs font-bold">Off-White Minimal Light</div>
              <div className="text-[10px] opacity-70">Notion/Linear clean daylight</div>
            </div>
          </button>
        </div>
      </div>

      {/* Currency & Financial Units */}
      <div className="financial-card p-5 space-y-4">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
          <Coins size={16} />
          <span>Currency & Regional Localization</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label-field">Default Currency Unit</label>
            <input
              type="text"
              value={settings?.currencySymbol ?? 'NPR'}
              onChange={(e) => updateSettings({ currencySymbol: e.target.value })}
              className="input-field"
              placeholder="NPR, Rs., $, €"
            />
          </div>

          <div>
            <label className="label-field">Month Start Day</label>
            <input
              type="number"
              min={1}
              max={28}
              value={settings?.monthStartDay ?? 1}
              onChange={(e) => updateSettings({ monthStartDay: parseInt(e.target.value) || 1 })}
              className="input-field"
            />
          </div>
        </div>
      </div>

      {/* Custom Categories Management */}
      <div className="financial-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Custom Transaction Categories
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">Define your personal spending taxonomy</p>
          </div>
          <button onClick={() => setIsAddCatOpen(true)} className="btn-secondary text-xs py-1.5 px-3">
            <Plus size={14} />
            <span>Add Category</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2">
          {categories.map(cat => (
            <div
              key={cat.id}
              className="p-2.5 rounded-xl border border-zinc-200/60 dark:border-zinc-800/60 bg-zinc-50 dark:bg-zinc-800/30 flex items-center justify-between text-xs"
            >
              <div className="flex items-center gap-2 truncate">
                <CategoryIcon iconName={cat.icon} color={cat.color} size={14} />
                <span className="font-semibold text-zinc-800 dark:text-zinc-200 truncate">{cat.name}</span>
              </div>

              {!cat.isDefault && (
                <button
                  onClick={() => handleDeleteCategory(cat.id)}
                  className="p-1 rounded text-zinc-400 hover:text-red-500 hover:bg-red-500/10"
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Add Custom Category Modal */}
      <Modal isOpen={isAddCatOpen} onClose={() => setIsAddCatOpen(false)} title="Create Custom Category">
        <form onSubmit={handleAddCategory} className="space-y-4">
          <div>
            <label className="label-field">Category Name</label>
            <input
              type="text"
              placeholder="e.g. Gym, Pet Care, Gaming"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="label-field">Classification</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setNewCatType('expense')}
                className={`py-2 text-xs font-semibold rounded-xl border transition-all ${
                  newCatType === 'expense'
                    ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-900'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 border-transparent'
                }`}
              >
                Expense Category
              </button>
              <button
                type="button"
                onClick={() => setNewCatType('income')}
                className={`py-2 text-xs font-semibold rounded-xl border transition-all ${
                  newCatType === 'income'
                    ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-900'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 border-transparent'
                }`}
              >
                Income Source
              </button>
            </div>
          </div>

          <div>
            <label className="label-field">Category Accent Color</label>
            <input
              type="color"
              value={newCatColor}
              onChange={(e) => setNewCatColor(e.target.value)}
              className="w-12 h-8 rounded cursor-pointer"
            />
          </div>

          <div className="pt-2">
            <button type="submit" className="btn-primary w-full py-2.5">
              Add Category
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
