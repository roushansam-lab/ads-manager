import { cn } from '@/lib/utils/helpers'

interface StatusBadgeProps {
  status: string
  className?: string
}

const map: Record<string, string> = {
  ACTIVE: 'bg-success-light text-success-dark border-success/20',
  PAUSED: 'bg-warning-light text-warning-dark border-warning/20',
  DELETED: 'bg-danger-light text-danger border-danger/20',
  ARCHIVED: 'bg-surface-2 text-ink-tertiary border-surface-3',
}

export default function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium border',
      map[status] || 'bg-surface-2 text-ink-secondary border-surface-3',
      className
    )}>
      <span className={cn(
        'w-1.5 h-1.5 rounded-full',
        status === 'ACTIVE' ? 'bg-success animate-pulse-slow' :
        status === 'PAUSED' ? 'bg-warning' : 'bg-ink-tertiary'
      )} />
      {status}
    </span>
  )
}
