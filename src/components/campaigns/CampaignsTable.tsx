'use client'
import { useState, useEffect, useCallback } from 'react'
import { Play, Pause, Trash2, Plus, ChevronDown, ChevronUp, Search } from 'lucide-react'
import StatusBadge from '@/components/ui/StatusBadge'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { TableRowSkeleton } from '@/components/ui/Skeleton'
import { useAppStore } from '@/lib/store/app-store'
import { formatCurrency, formatNumber, formatROAS, formatPercent, roasColor } from '@/lib/utils/helpers'
import { cn } from '@/lib/utils/helpers'
import type { MetaCampaign } from '@/types/meta'

type SortKey = 'name' | 'status' | 'roas' | 'spend' | 'purchases' | 'budget'
type SortDir = 'asc' | 'desc'

export default function CampaignsTable() {
  const { campaigns, setCampaigns, isLoading, setLoading, datePreset, updateCampaignStatus, addToast } = useAppStore()
  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState<SortKey>('roas')
  const [sortDir, setSortDir] = useState<SortDir>('desc')
  const [confirm, setConfirm] = useState<{ open: boolean; id: string; action: 'pause' | 'activate' | 'delete'; name: string }>({
    open: false, id: '', action: 'pause', name: ''
  })
  const [showCreate, setShowCreate] = useState(false)
  const [newCamp, setNewCamp] = useState({ name: '', objective: 'OUTCOME_SALES', daily_budget: 100 })
  const [creating, setCreating] = useState(false)

  const fetchCampaigns = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/campaigns?date_preset=${datePreset}`).then(r => r.json())
      if (res.data) setCampaigns(res.data)
    } catch {
      addToast({ type: 'error', title: 'Failed to load campaigns' })
    } finally {
      setLoading(false)
    }
  }, [datePreset, setCampaigns, setLoading, addToast])

  useEffect(() => { fetchCampaigns() }, [fetchCampaigns])

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('desc') }
  }

  const handleAction = async () => {
    const { id, action } = confirm
    setConfirm(c => ({ ...c, open: false }))
    try {
      let res
      if (action === 'delete') {
        res = await fetch(`/api/campaigns/${id}`, { method: 'DELETE' }).then(r => r.json())
      } else {
        const status = action === 'pause' ? 'PAUSED' : 'ACTIVE'
        res = await fetch(`/api/campaigns/${id}`, {
          method: 'PATCH', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status })
        }).then(r => r.json())
        if (res.data?.success) updateCampaignStatus(id, status as any)
      }
      addToast({ type: 'success', title: `Campaign ${action}d`, message: res.demo ? 'Demo — no real changes made' : '' })
      if (action === 'delete') fetchCampaigns()
    } catch {
      addToast({ type: 'error', title: 'Action failed' })
    }
  }

  const handleCreate = async () => {
    if (!newCamp.name.trim()) return
    setCreating(true)
    try {
      const res = await fetch('/api/campaigns', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newCamp, special_ad_categories: [], status: 'PAUSED' })
      }).then(r => r.json())
      addToast({ type: 'success', title: 'Campaign created', message: res.demo ? `ID: demo (Demo mode)` : `ID: ${res.data.id}` })
      setShowCreate(false)
      setNewCamp({ name: '', objective: 'OUTCOME_SALES', daily_budget: 100 })
      fetchCampaigns()
    } catch {
      addToast({ type: 'error', title: 'Create failed' })
    } finally {
      setCreating(false)
    }
  }

  const sorted = [...campaigns]
    .filter(c => c.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      let av = 0, bv = 0
      if (sortKey === 'name') return sortDir === 'asc' ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)
      if (sortKey === 'roas') { av = a.insights?.roas || 0; bv = b.insights?.roas || 0 }
      if (sortKey === 'spend') { av = a.insights?.spend || 0; bv = b.insights?.spend || 0 }
      if (sortKey === 'purchases') { av = a.insights?.purchases || 0; bv = b.insights?.purchases || 0 }
      if (sortKey === 'budget') { av = a.daily_budget || 0; bv = b.daily_budget || 0 }
      return sortDir === 'asc' ? av - bv : bv - av
    })

  const SortIcon = ({ k }: { k: SortKey }) =>
    sortKey === k ? (sortDir === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />) : null

  return (
    <div className="p-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-tertiary" />
          <input
            type="text" placeholder="Search campaigns..."
            value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm border border-surface-3 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="flex items-center gap-2 px-4 py-2 bg-brand-500 text-white text-sm font-medium rounded-lg hover:bg-brand-600 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Campaign
        </button>
      </div>

      {/* Create form */}
      {showCreate && (
        <div className="mb-6 bg-white rounded-xl border border-brand-500/20 shadow-card p-5 animate-slide-up">
          <h3 className="text-sm font-semibold text-ink-primary mb-4">Create New Campaign (starts PAUSED)</h3>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-medium text-ink-secondary block mb-1">Campaign Name</label>
              <input
                type="text" placeholder="e.g. ASC+ — Product Name [BROAD]"
                value={newCamp.name} onChange={e => setNewCamp(p => ({ ...p, name: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-surface-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-ink-secondary block mb-1">Objective</label>
              <select
                value={newCamp.objective} onChange={e => setNewCamp(p => ({ ...p, objective: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-surface-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              >
                <option value="OUTCOME_SALES">Sales (Recommended)</option>
                <option value="OUTCOME_TRAFFIC">Traffic</option>
                <option value="OUTCOME_LEADS">Leads</option>
                <option value="OUTCOME_AWARENESS">Awareness</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-ink-secondary block mb-1">Daily Budget ($)</label>
              <input
                type="number" min={1}
                value={newCamp.daily_budget} onChange={e => setNewCamp(p => ({ ...p, daily_budget: +e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-surface-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button
              onClick={handleCreate} disabled={creating}
              className="px-4 py-2 bg-brand-500 text-white text-sm font-medium rounded-lg hover:bg-brand-600 disabled:opacity-50 transition-colors"
            >
              {creating ? 'Creating...' : 'Create Campaign'}
            </button>
            <button onClick={() => setShowCreate(false)} className="px-4 py-2 text-sm font-medium text-ink-secondary border border-surface-3 rounded-lg hover:bg-surface-1 transition-colors">
              Cancel
            </button>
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
                  { key: 'name', label: 'Campaign' },
                  { key: 'status', label: 'Status' },
                  { key: 'budget', label: 'Budget/day' },
                  { key: 'spend', label: 'Spend' },
                  { key: 'roas', label: 'ROAS' },
                  { key: 'purchases', label: 'Purchases' },
                ].map(col => (
                  <th
                    key={col.key}
                    onClick={() => handleSort(col.key as SortKey)}
                    className="px-4 py-3 text-left text-xs font-semibold text-ink-tertiary uppercase tracking-wider cursor-pointer hover:text-ink-primary select-none"
                  >
                    <span className="flex items-center gap-1">{col.label}<SortIcon k={col.key as SortKey} /></span>
                  </th>
                ))}
                <th className="px-4 py-3 text-left text-xs font-semibold text-ink-tertiary uppercase tracking-wider">CTR</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-ink-tertiary uppercase tracking-wider">CPA</th>
                <th className="px-4 py-3 text-xs font-semibold text-ink-tertiary uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-2">
              {isLoading ? (
                Array.from({ length: 4 }).map((_, i) => <TableRowSkeleton key={i} cols={9} />)
              ) : sorted.map((camp: MetaCampaign) => (
                <tr key={camp.id} className="hover:bg-surface-1 transition-colors">
                  <td className="px-4 py-3 max-w-[220px]">
                    <p className="text-sm font-medium text-ink-primary truncate">{camp.name}</p>
                    <p className="text-xs text-ink-tertiary">{camp.objective.replace('OUTCOME_', '')}</p>
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={camp.status} /></td>
                  <td className="px-4 py-3 text-sm text-ink-secondary">{camp.daily_budget ? formatCurrency(camp.daily_budget) : '—'}</td>
                  <td className="px-4 py-3 text-sm text-ink-primary font-medium">{camp.insights ? formatCurrency(camp.insights.spend) : '—'}</td>
                  <td className="px-4 py-3">
                    {camp.insights ? (
                      <span className={cn('text-sm font-semibold', roasColor(camp.insights.roas))}>
                        {formatROAS(camp.insights.roas)}
                      </span>
                    ) : '—'}
                  </td>
                  <td className="px-4 py-3 text-sm text-ink-secondary">{camp.insights?.purchases ?? '—'}</td>
                  <td className="px-4 py-3 text-sm text-ink-secondary">{camp.insights ? formatPercent(camp.insights.ctr) : '—'}</td>
                  <td className="px-4 py-3 text-sm text-ink-secondary">{camp.insights?.cpp ? formatCurrency(camp.insights.cpp) : '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      {camp.status === 'ACTIVE' ? (
                        <button
                          onClick={() => setConfirm({ open: true, id: camp.id, action: 'pause', name: camp.name })}
                          className="p-1.5 rounded-lg text-warning hover:bg-warning-light transition-colors"
                          title="Pause"
                        ><Pause className="w-3.5 h-3.5" /></button>
                      ) : (
                        <button
                          onClick={() => setConfirm({ open: true, id: camp.id, action: 'activate', name: camp.name })}
                          className="p-1.5 rounded-lg text-success hover:bg-success-light transition-colors"
                          title="Activate"
                        ><Play className="w-3.5 h-3.5" /></button>
                      )}
                      <button
                        onClick={() => setConfirm({ open: true, id: camp.id, action: 'delete', name: camp.name })}
                        className="p-1.5 rounded-lg text-danger hover:bg-danger-light transition-colors"
                        title="Delete"
                      ><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!isLoading && sorted.length === 0 && (
          <div className="text-center py-12 text-ink-tertiary text-sm">No campaigns found.</div>
        )}
      </div>

      <ConfirmDialog
        open={confirm.open}
        title={`${confirm.action === 'delete' ? 'Delete' : confirm.action === 'pause' ? 'Pause' : 'Activate'} campaign?`}
        message={`"${confirm.name}" will be ${confirm.action === 'delete' ? 'permanently deleted' : confirm.action === 'pause' ? 'paused immediately' : 'set to active'}.`}
        confirmLabel={confirm.action === 'delete' ? 'Delete' : confirm.action === 'pause' ? 'Pause' : 'Activate'}
        variant={confirm.action === 'delete' ? 'danger' : 'warning'}
        onConfirm={handleAction}
        onCancel={() => setConfirm(c => ({ ...c, open: false }))}
      />
    </div>
  )
}
