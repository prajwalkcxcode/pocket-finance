import {
  Banknote, Building2, Smartphone, Wallet, CreditCard,
  PiggyBank, Landmark, CircleDollarSign
} from 'lucide-react'
import type { AccountType } from '../../types'

const iconMap: Record<string, React.ComponentType<any>> = {
  Banknote,
  Building2,
  Smartphone,
  Wallet,
  CreditCard,
  PiggyBank,
  Landmark,
  CircleDollarSign,
}

interface AccountIconProps {
  iconName: string
  color: string
  size?: number
  className?: string
}

export function AccountIcon({ iconName, color, size = 20, className = '' }: AccountIconProps) {
  const Icon = iconMap[iconName] ?? Wallet
  return (
    <div
      className={`rounded-xl flex items-center justify-center ${className}`}
      style={{ backgroundColor: `${color}20`, width: size + 16, height: size + 16 }}
    >
      <Icon size={size} style={{ color }} />
    </div>
  )
}

export function getAccountTypeIcon(type: AccountType): string {
  const map: Record<AccountType, string> = {
    cash: 'Banknote',
    bank: 'Building2',
    esewa: 'Smartphone',
    khalti: 'Wallet',
    wallet: 'CreditCard',
    savings: 'PiggyBank',
    other: 'CircleDollarSign',
  }
  return map[type] ?? 'Wallet'
}
