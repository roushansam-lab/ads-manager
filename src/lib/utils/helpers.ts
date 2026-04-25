import { type ClassValue, clsx } from 'clsx'

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

export function formatCurrency(value: number, compact = false): string {
  if (compact && value >= 1000) {
    return `$${(value / 1000).toFixed(1)}k`
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value)
}

export function formatNumber(value: number, compact = false): string {
  if (compact && value >= 1000000) return `${(value / 1000000).toFixed(1)}M`
  if (compact && value >= 1000) return `${(value / 1000).toFixed(1)}k`
  return new Intl.NumberFormat('en-US').format(Math.round(value))
}

export function formatPercent(value: number, decimals = 2): string {
  return `${value.toFixed(decimals)}%`
}

export function formatROAS(value: number): string {
  return `${value.toFixed(2)}x`
}

export function roasColor(roas: number): string {
  if (roas >= 3.0) return 'text-success-dark'
  if (roas >= 2.5) return 'text-success'
  if (roas >= 1.5) return 'text-warning-dark'
  if (roas >= 1.0) return 'text-warning'
  return 'text-danger'
}

export function roasBadgeClass(roas: number): string {
  if (roas >= 3.0) return 'badge-success'
  if (roas >= 2.5) return 'badge-success-light'
  if (roas >= 1.5) return 'badge-warning'
  if (roas >= 1.0) return 'badge-warning-light'
  return 'badge-danger'
}

export function statusColor(status: string): string {
  switch (status) {
    case 'ACTIVE': return 'text-success-dark'
    case 'PAUSED': return 'text-warning-dark'
    case 'DELETED': return 'text-danger'
    default: return 'text-ink-tertiary'
  }
}

export function getAdSetRecommendation(roas: number, spend: number): {
  label: string
  action: 'scale' | 'watch' | 'kill'
  color: string
  bgColor: string
} {
  if (roas >= 2.5 && spend >= 50) return { label: 'Scale +20%', action: 'scale', color: 'text-success-dark', bgColor: 'bg-success-light' }
  if (roas >= 1.5) return { label: 'Monitor', action: 'watch', color: 'text-warning-dark', bgColor: 'bg-warning-light' }
  if (roas >= 1.0) return { label: 'Optimise', action: 'watch', color: 'text-warning-dark', bgColor: 'bg-warning-light' }
  return { label: 'Pause', action: 'kill', color: 'text-danger', bgColor: 'bg-danger-light' }
}

export function scaleBudget(current: number, steps = 8): number[] {
  const ladder = [current]
  for (let i = 1; i < steps; i++) {
    ladder.push(Math.round(ladder[i - 1] * 1.2))
  }
  return ladder
}

export const DATE_PRESET_LABELS: Record<string, string> = {
  today: 'Today',
  yesterday: 'Yesterday',
  last_3d: 'Last 3 days',
  last_7d: 'Last 7 days',
  last_14d: 'Last 14 days',
  last_28d: 'Last 28 days',
  last_30d: 'Last 30 days',
  this_month: 'This month',
}
