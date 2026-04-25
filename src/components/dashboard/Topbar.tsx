'use client'
import { RefreshCw, Calendar, ToggleLeft, ToggleRight, Bell } from 'lucide-react'
import { useAppStore } from '@/lib/store/app-store'
import { DATE_PRESET_LABELS } from '@/lib/utils/helpers'
import { cn } from '@/lib/utils/helpers'

export default function Topbar({ title, onRefresh }: { title: string; onRefresh?: () => void }) {
  const { datePreset, setDatePreset, isLoading, isDemoMode, toggleDemoMode, lastRefresh } = useAppStore()

  return (
    <header className="h-14 bg-white border-b border-surface-3 flex items-center px-6 gap-4 sticky top-0 z-30">
      <h1 className="text-base font-semibold text-ink-primary flex-1">{title}</h1>

      {/* Date preset */}
      <div className="flex items-center gap-1.5">
        <Calendar className="w-4 h-4 text-ink-tertiary" />
        <select
          value={datePreset}
          onChange={(e) => setDatePreset(e.target.value as any)}
          className="text-sm text-ink-secondary bg-surface-1 border border-surface-3 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-brand-500/20 cursor-pointer"
        >
          {Object.entries(DATE_PRESET_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
      </div>

      {/* Demo toggle */}
      <button
        onClick={toggleDemoMode}
        className={cn(
          'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all',
          isDemoMode
            ? 'bg-warning-light text-warning-dark border-warning/20'
            : 'bg-success-light text-success-dark border-success/20'
        )}
      >
        {isDemoMode
          ? <ToggleLeft className="w-3.5 h-3.5" />
          : <ToggleRight className="w-3.5 h-3.5" />}
        {isDemoMode ? 'Demo' : 'Live'}
      </button>

      {/* Refresh */}
      <button
        onClick={onRefresh}
        disabled={isLoading}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-brand-500 text-white hover:bg-brand-600 disabled:opacity-50 transition-colors"
      >
        <RefreshCw className={cn('w-3.5 h-3.5', isLoading && 'animate-spin')} />
        {isLoading ? 'Loading...' : 'Refresh'}
      </button>

      {lastRefresh && (
        <span className="text-xs text-ink-tertiary hidden lg:block">
          {lastRefresh.toLocaleTimeString()}
        </span>
      )}
    </header>
  )
}
