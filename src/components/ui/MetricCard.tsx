import { cn } from '@/lib/utils/helpers'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface MetricCardProps {
  label: string
  value: string
  sub?: string
  trend?: number
  highlight?: boolean
  icon?: React.ReactNode
  className?: string
}

export default function MetricCard({ label, value, sub, trend, highlight, icon, className }: MetricCardProps) {
  return (
    <div className={cn(
      'bg-white rounded-xl border border-surface-3 p-4 shadow-card flex flex-col gap-1',
      highlight && 'border-brand-500/30 bg-brand-50',
      className
    )}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-ink-tertiary uppercase tracking-wider">{label}</span>
        {icon && <span className="text-ink-tertiary">{icon}</span>}
      </div>
      <div className="flex items-end gap-2 mt-1">
        <span className={cn('text-2xl font-semibold leading-none', highlight ? 'text-brand-700' : 'text-ink-primary')}>
          {value}
        </span>
        {trend !== undefined && (
          <span className={cn(
            'flex items-center gap-0.5 text-xs font-medium mb-0.5',
            trend > 0 ? 'text-success' : trend < 0 ? 'text-danger' : 'text-ink-tertiary'
          )}>
            {trend > 0 ? <TrendingUp className="w-3 h-3" /> : trend < 0 ? <TrendingDown className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
            {Math.abs(trend).toFixed(1)}%
          </span>
        )}
      </div>
      {sub && <span className="text-xs text-ink-tertiary">{sub}</span>}
    </div>
  )
}
