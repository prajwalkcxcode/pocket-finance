import {
  Utensils, Bus, GraduationCap, Wifi, ShoppingBag, Sparkles,
  Tv, Users, Gift, Heart, RefreshCw, MoreHorizontal, Landmark,
  Laptop, Plus, Minus, ArrowUpRight, ArrowDownRight,
} from 'lucide-react'

const iconMap: Record<string, React.ComponentType<{ size?: number; style?: React.CSSProperties }>> = {
  Utensils,
  Bus,
  GraduationCap,
  Wifi,
  ShoppingBag,
  Sparkles,
  Tv,
  Users,
  Gift,
  Heart,
  RefreshCw,
  MoreHorizontal,
  Landmark,
  Laptop,
  Plus,
  Minus,
  ArrowUpRight,
  ArrowDownRight,
}

interface CategoryIconProps {
  iconName: string
  color: string
  size?: number
  showBg?: boolean
}

export function CategoryIcon({ iconName, color, size = 16, showBg = true }: CategoryIconProps) {
  const Icon = iconMap[iconName] ?? MoreHorizontal
  const bgSize = size + 14

  if (!showBg) {
    return <Icon size={size} style={{ color }} />
  }

  return (
    <div
      className="rounded-full flex items-center justify-center flex-shrink-0"
      style={{
        backgroundColor: `${color}20`,
        width: bgSize,
        height: bgSize,
      }}
    >
      <Icon size={size} style={{ color }} />
    </div>
  )
}
