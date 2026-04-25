'use client'
import { useState, useEffect, useCallback } from 'react'
import { Play, Pause, Copy, Trash2, TrendingUp, TrendingDown, Search, Filter, ChevronDown, ChevronUp, Zap } from 'lucide-react'
import StatusBadge from '@/components/ui/StatusBadge'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { TableRowSkeleton } from '@/components/ui/Skeleton'
import { useAppStore } from '@/lib/store/app-store'
import { formatCurrency, formatROAS, formatPercent, getAdSetRecommendation, scaleBudget } from '@/lib/utils/helpers'
import { cn } from '@/lib/utils/helpers'
import type { MetaAdSet } from '@/types/meta'

type SortKey = 'name' | 'roas' | 'spend' | 'purchases' | 'budget' | 'cpa'
type SortDir = 'asc' | 'desc'
type FilterStatus = 'ALL' | 'ACTIVE' | 'PAUSED' | 'WINNERS' | 'LOSERS'

export default function AdSetsManager() {
  const { adsets, setAdsets, isLoading, setLoading, datePreset, updateAdSetStatus, updateAdSetBudget, addToast } = useAppStore()
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('ALL')
  const [sortKey, setSortKey] = useState<SortKey>('roas')
  const [sortDir, setSortDir] = useState<SortDir>('desc')
  const [confirm, setConfirm] = useState<{ open: boolean; id: string; action: string; name: string; extra?: any }>({ open: false, id: '', action: '', name: '' })
  const [scaleLadder, setScaleLadder] = useState<{ adsetId: string; steps: number[] } | null>(null)
  const [actioning, setActioning] = useState<string | null>(null)

  const fetchAdSets = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/adsets?date_preset=${datePreset}`).then(r => r.json())
      if (res.data) setAdsets(res.data)
    } catch {
      addToast({ type: 'error', title: 'Failed to load ad sets' })
    } finally {
      setLoading(false)
    }
  }, [datePreset, setAdsets, setLoading, addToast])

  useEffect(() => { fetchAdSets() }, [fetchAdSets])

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('desc') }
  }

  const handleAction = async () => {
    const { id, action, name, extra } = confirm
    setConfirm(c => ({ ...c, open: false }))
    setActioning(id)
    try {
      if (action === 'pause' || action === 'activate') {
        const status = action === 'pause' ? 'PAUSED' : 'ACTIVE'
        const res = await fetch(`/api/adsets/${id}`, {
          method: 'PATCH', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status })
        }).then(r => r.json())
        if (res.data?.success) updateAdSetStatus(id, status as any)
        addToast({ type: 'success', title: `Ad set ${action}d`, message: res.demo ? 'Demo — no real changes' : undefined })
      } else if (action === 'scale') {
        const newBudget = extra?.newBudget
        const res = await fetch(`/api/adsets/${id}`, {
          method: 'PATCH', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ daily_budget: newBudget })
        }).then(r => r.json())
        if (res.data?.success) updateAdSetBudget(id, newBudget)
        addToast({ type: 'success', title: `Budget scaled to $${newBudget}/day`, message: res.demo ? 'Demo — no real changes' : undefined })
        setScaleLadder(null)
      } else if (action === 'duplicate') {
        const res = await fetch(`/api/adsets/${id}/duplicate`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: `${name} — Scale Copy`, budget: extra?.newBudget })
        }).then(r => r.json())
        addToast({ type: 'success', title: 'Ad set duplicated', message: res.demo ? `New ID: ${res.data.id} (Demo)` : `New ID: ${res.data.id}` })
        fetchAdSets()
      }
    } catch {
      addToast({ type: 'error', title: 'Action failed', message: 'Check your API credentials' })
    } finally {
      setActioning(null)
    }
  }

  const filtered = adsets
    .filter(a => {
      if (!a.name.toLowerCase().includes(search.toLowerCase())) return false
      if (filterStatus === 'ACTIVE') return a.status === 'ACTIVE'
      if (filterStatus === 'PAUSED') return a.status === 'PAUSED'
      if (filterStatus === 'WINNERS') return (a.insights?.roas || 0) >= 2.5 && a.status === 'ACTIVE'
      if (filterStatus === 'LOSERS') return a.status === 'ACTIVE' && a.insights && a.insights.roas < 1.0
      return true
    })
    .sort((a, b) => {
      if (sortKey === 'name') return sortDir === 'asc' ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)
      const av = sortKey === 'roas' ? (a.insights?.roas || 0) : sortKey === 'spend' ? (a.insights?.spend || 0) : sortKey === 'purchases' ? (a.insights?.purchases || 0) : sortKey === 'cpa' ? (a.insights?.cpp || 0) : a.daily_budget
      const bv = sortKey === 'roas' ? (b.insights?.roas || 0) : sortKey === 'spend' ? (b.insights?.spend || 0) : sortKey === 'purchases' ? (b.insights?.purchases || 0) : sortKey === 'cpa' ? (b.insights?.cpp || 0) : b.daily_budget
      return sortDir === 'asc' ? av - bv : bv - av
    })

  const SortIcon = ({ k }: { k: SortKey }) =>
    sortKey === k ? (sortDir === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />) : null

  const filterCounts = {
    ALL: adsets.length,
    ACTIVE: adsets.filter(a => a.status === 'ACTIVE').length,
    PAUSED: adsets.filter(a => a.status === 'PAUSED').length,
    WINNERS: adsets.filter(a => (a.insights?.roas || 0) >= 2.5 && a.status === 'ACTIVE').length,
    LOSERS: adsets.filter(a => a.status === 'ACTIVE' && a.insights && a.insights.roas < 1.0).length,
  }

  return (
    <div className="p-6 animate-fade-in">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-tertiary" />
          <input
            type="text" placeholder="Search ad sets..."
            value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm border border-surface-3 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>
        <div className="flex items-center gap-1 bg-surface-1 border border-surface-3 rounded-lg p-1">
          {(Object.keys(filterCounts) as FilterStatus[]).map(f => (
            <button
              key={f}
              onClick={() => setFilterStatus(f)}
              className={cn(
                'px-3 py-1.5 rounded-md text-xs font-medium transition-all',
                filterStatus === f
                  ? f === 'WINNERS' ? 'bg-success-light text-success-dark' : f === 'LOSERS' ? 'bg-danger-light text-danger' : 'bg-white text-ink-primary shadow-card'
                  : 'text-ink-tertiary hover:text-ink-secondary'
              )}
            >
              {f} <span className="ml-1 opacity-60">{filterCounts[f]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Scale Ladder Panel */}
      {scaleLadder && (
        <div className="mb-6 bg-white border border-success/30 rounded-xl shadow-card p-5 animate-slide-up">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="w-4 h-4 text-success" />
            <h3 className="text-sm font-semibold text-ink-primary">Budget Scale Ladder — 20% Rule</h3>
            <button onClick={() => setScaleLadder(null)} className="ml-auto text-xs text-ink-tertiary hover:text-ink-secondary">Close</button>
          </div>
          <p className="text-xs text-ink-secondary mb-3">Select the next step. Max 20% increase every 3-4 days to avoid resetting the learning phase.</p>
          <div className="flex flex-wrap gap-2">
            {scaleLadder.steps.map((step, i) => (
              <button
                key={step}
                onClick={() => setConfirm({ open: true, id: scaleLadder.adsetId, action: 'scale', name: '', extra: { newBudget: step } })}
                className={cn(
                  'px-3 py-2 rounded-lg text-sm font-medium border transition-all',
                  i === 0
                    ? 'bg-brand-500 text-white border-brand-500 hover:bg-brand-600'
                    : 'border-surface-3 text-ink-secondary hover:border-brand-500/40 hover:text-brand-600'
                )}
              >
                ${step}/day {i === 0 && '← Next'}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-xl border border-surface-3 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-surface-3 bg-surface-1">
                {[
                  { key: 'name', label: 'Ad Set' },
                  { key: 'status', label: 'Status' },
                  { key: 'budget', label: 'Budget/day' },
                  { key: 'spend', label: 'Spend' },
                  { key: 'roas', label: 'ROAS' },
                  { key: 'purchases', label: 'Purchases' },
                  { key: 'cpa', label: 'CPA' },
                ].map(col => (
                  <th
                    key={col.key}
                    onClick={() => handleSort(col.key as SortKey)}
                    className="px-4 py-3 text-left text-xs font-semibold text-ink-tertiary uppercase tracking-wider cursor-pointer hover:text-ink-primary select-none"
                  >
                    <span className="flex items-center gap-1">{col.label}<SortIcon k={col.key as SortKey} /></span>
                  </th>
                ))}
                <th className="px-4 py-3 text-xs font-semibold text-ink-tertiary uppercase tracking-wider">CTR</th>
                <th className="px-4 py-3 text-xs font-semibold text-ink-tertiary uppercase tracking-wider">Rec.</th>
                <th className="px-4 py-3 text-xs font-semibold text-ink-tertiary uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-2">
              {isLoading ? (
                Array.from({ length: 6 }).map((_, i) => <TableRowSkeleton key={i} cols={10} />)
              ) : filtered.map((adset: MetaAdSet) => {
                const rec = adset.insights ? getAdSetRecommendation(adset.insights.roas, adset.insights.spend) : null
                const isActioning = actioning === adset.id
                return (
                  <tr key={adset.id} className={cn('hover:bg-surface-1 transition-colors', isActioning && 'opacity-50')}>
                    <td className="px-4 py-3 max-w-[200px]">
                      <p className="text-sm font-medium text-ink-primary truncate">{adset.name}</p>
                      <p className="text-xs text-ink-tertiary truncate">{adset.campaign_id}</p>
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={adset.status} /></td>
                    <td className="px-4 py-3 text-sm text-ink-secondary">{formatCurrency(adset.daily_budget)}</td>
                    <td className="px-4 py-3 text-sm font-medium text-ink-primary">{adset.insights ? formatCurrency(adset.insights.spend) : '—'}</td>
                    <td className="px-4 py-3">
                      {adset.insights ? (
                        <span className={cn('text-sm font-bold',
                          adset.insights.roas >= 3 ? 'text-success-dark' :
                          adset.insights.roas >= 2.5 ? 'text-success' :
                          adset.insights.roas >= 1 ? 'text-warning-dark' : 'text-danger'
                        )}>
                          {formatROAS(adset.insights.roas)}
                        </span>
                      ) : '—'}
                    </td>
                    <td className="px-4 py-3 text-sm text-ink-secondary">{adset.insights?.purchases ?? '—'}</td>
                    <td className="px-4 py-3 text-sm text-ink-secondary">{adset.insights?.cpp ? formatCurrency(adset.insights.cpp) : '—'}</td>
                    <td className="px-4 py-3 text-sm text-ink-secondary">{adset.insights ? formatPercent(adset.insights.ctr) : '—'}</td>
                    <td className="px-4 py-3">
                      {rec && (
                        <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full', rec.bgColor, rec.color)}>
                          {rec.label}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {adset.insights && adset.insights.roas >= 2.5 && (
                          <button
                            onClick={() => setScaleLadder({ adsetId: adset.id, steps: scaleBudget(adset.daily_budget).slice(1) })}
                            className="p-1.5 rounded-lg text-success hover:bg-success-light transition-colors"
                            title="Scale budget"
                            disabled={isActioning}
                          ><TrendingUp className="w-3.5 h-3.5" /></button>
                        )}
                        <button
                          onClick={() => setConfirm({ open: true, id: adset.id, action: 'duplicate', name: adset.name, extra: { newBudget: Math.round(adset.daily_budget * 1.2) } })}
                          className="p-1.5 rounded-lg text-brand-500 hover:bg-brand-50 transition-colors"
                          title="Duplicate"
                          disabled={isActioning}
                        ><Copy className="w-3.5 h-3.5" /></button>
                        {adset.status === 'ACTIVE' ? (
                          <button
                            onClick={() => setConfirm({ open: true, id: adset.id, action: 'pause', name: adset.name })}
                            className="p-1.5 rounded-lg text-warning hover:bg-warning-light transition-colors"
                            title="Pause"
                            disabled={isActioning}
                          ><Pause className="w-3.5 h-3.5" /></button>
                        ) : (
                          <button
                            onClick={() => setConfirm({ open: true, id: adset.id, action: 'activate', name: adset.name })}
                            className="p-1.5 rounded-lg text-success hover:bg-success-light transition-colors"
                            title="Activate"
                            disabled={isActioning}
                          ><Play className="w-3.5 h-3.5" /></button>
                        )}
                        {adset.insights && adset.insights.roas < 1.0 && (
                          <button
                            onClick={() => setConfirm({ open: true, id: adset.id, action: 'pause', name: adset.name })}
                            className="p-1.5 rounded-lg bg-danger-light text-danger hover:bg-danger/20 transition-colors"
                            title="Kill (recommended)"
                            disabled={isActioning}
                          ><TrendingDown className="w-3.5 h-3.5" /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        {!isLoading && filtered.length === 0 && (
          <div className="text-center py-12 text-ink-tertiary text-sm">No ad sets match the current filter.</div>
        )}
      </div>

      <ConfirmDialog
        open={confirm.open}
        title={
          confirm.action === 'pause' ? 'Pause ad set?' :
          confirm.action === 'activate' ? 'Activate ad set?' :
          confirm.action === 'scale' ? `Scale budget to $${confirm.extra?.newBudget}/day?` :
          'Duplicate ad set?'
        }
        message={
          confirm.action === 'pause' ? `"${confirm.name}" will stop spending immediately.` :
          confirm.action === 'activate' ? `"${confirm.name}" will begin spending.` :
          confirm.action === 'scale' ? `This follows the 20% rule. The ad set will restart learning if you jump more than one step at a time.` :
          `A copy of "${confirm.name}" will be created with a $${confirm.extra?.newBudget}/day budget and set to PAUSED.`
        }
        confirmLabel={
          confirm.action === 'pause' ? 'Pause' :
          confirm.action === 'activate' ? 'Activate' :
          confirm.action === 'scale' ? 'Scale Budget' : 'Duplicate'
        }
        variant={confirm.action === 'pause' ? 'warning' : 'info'}
        onConfirm={handleAction}
        onCancel={() => setConfirm(c => ({ ...c, open: false }))}
      />
    </div>
  )
}
