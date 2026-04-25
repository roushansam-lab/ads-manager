'use client'
import { useState, useEffect } from 'react'
import { Zap, Plus, Trash2, Play, ToggleLeft, ToggleRight, CheckCircle2, XCircle, AlertTriangle, Clock } from 'lucide-react'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { useAppStore } from '@/lib/store/app-store'
import { cn } from '@/lib/utils/helpers'
import type { AutoRule } from '@/types/meta'
import { DEFAULT_RULES } from '@/lib/meta-api/mock-data'

const METRIC_LABELS: Record<string, string> = {
  roas: 'ROAS', cpa: 'CPA ($)', ctr: 'CTR (%)', spend: 'Spend ($)',
  cpm: 'CPM ($)', impressions: 'Impressions', purchases: 'Purchases'
}
const OP_LABELS: Record<string, string> = { gt: '>', gte: '≥', lt: '<', lte: '≤', eq: '=' }
const ACTION_LABELS: Record<string, string> = {
  INCREASE_BUDGET: 'Raise Budget', DECREASE_BUDGET: 'Lower Budget',
  PAUSE: 'Pause', ENABLE: 'Enable', DUPLICATE: 'Duplicate', NOTIFY: 'Notify'
}

function RuleCard({ rule, onToggle, onDelete }: { rule: AutoRule; onToggle: () => void; onDelete: () => void }) {
  const typeColors = {
    SCALE: 'border-success/30 bg-success-light/30',
    PAUSE: 'border-danger/30 bg-danger-light/30',
    DUPLICATE: 'border-brand-500/20 bg-brand-50',
    BUDGET_CAP: 'border-warning/30 bg-warning-light/30',
  }
  const typeIcons = {
    SCALE: <CheckCircle2 className="w-4 h-4 text-success" />,
    PAUSE: <XCircle className="w-4 h-4 text-danger" />,
    DUPLICATE: <Zap className="w-4 h-4 text-brand-500" />,
    BUDGET_CAP: <AlertTriangle className="w-4 h-4 text-warning" />,
  }

  return (
    <div className={cn(
      'rounded-xl border p-4 shadow-card transition-all',
      typeColors[rule.type],
      !rule.enabled && 'opacity-60 grayscale'
    )}>
      <div className="flex items-start gap-3">
        <div className="shrink-0 mt-0.5">{typeIcons[rule.type]}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-semibold text-ink-primary">{rule.name}</h3>
            <span className={cn(
              'text-xs px-2 py-0.5 rounded-full font-medium',
              rule.enabled ? 'bg-success-light text-success-dark' : 'bg-surface-2 text-ink-tertiary'
            )}>
              {rule.enabled ? 'Active' : 'Disabled'}
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-white/60 text-ink-tertiary border border-white/40">
              {rule.entity_type}
            </span>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-ink-secondary">
            <span className="font-medium">IF</span>
            <span className="px-2 py-0.5 bg-white/70 rounded-md border border-white/40 font-mono">
              {METRIC_LABELS[rule.condition.metric]} {OP_LABELS[rule.condition.operator]} {rule.condition.value}
            </span>
            {rule.condition.min_spend_threshold && (
              <>
                <span>AND spend ≥</span>
                <span className="px-2 py-0.5 bg-white/70 rounded-md border border-white/40 font-mono">
                  ${rule.condition.min_spend_threshold}
                </span>
              </>
            )}
            <span>in last</span>
            <span className="px-2 py-0.5 bg-white/70 rounded-md border border-white/40 font-mono">
              {rule.condition.time_window_days}d
            </span>
            <span className="font-medium ml-1">THEN</span>
            <span className="px-2 py-0.5 bg-white/70 rounded-md border border-white/40 font-mono">
              {ACTION_LABELS[rule.action.type]}
              {rule.action.value ? ` ${rule.action.value}${rule.action.unit === 'PERCENT' ? '%' : '$'}` : ''}
            </span>
          </div>

          {rule.action.notification_message && (
            <p className="mt-1.5 text-xs text-ink-tertiary italic">
              Note: {rule.action.notification_message}
            </p>
          )}

          <div className="mt-3 flex items-center gap-4 text-xs text-ink-tertiary">
            <span className="flex items-center gap-1">
              <Zap className="w-3 h-3" />
              Triggered {rule.trigger_count}x
            </span>
            {rule.last_triggered && (
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                Last: {new Date(rule.last_triggered).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={onToggle}
            className="p-1.5 rounded-lg text-ink-tertiary hover:text-ink-primary hover:bg-white/50 transition-colors"
            title={rule.enabled ? 'Disable rule' : 'Enable rule'}
          >
            {rule.enabled
              ? <ToggleRight className="w-4 h-4 text-success" />
              : <ToggleLeft className="w-4 h-4" />}
          </button>
          <button
            onClick={onDelete}
            className="p-1.5 rounded-lg text-ink-tertiary hover:text-danger hover:bg-danger-light transition-colors"
            title="Delete rule"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}

const BLANK_RULE: Omit<AutoRule, 'id' | 'created_at' | 'trigger_count'> = {
  name: '',
  type: 'SCALE',
  entity_type: 'ADSET',
  condition: { metric: 'roas', operator: 'gte', value: 2.5, time_window_days: 3, min_spend_threshold: 50 },
  action: { type: 'INCREASE_BUDGET', value: 20, unit: 'PERCENT' },
  enabled: true,
}

export default function RulesEngine() {
  const { rules, setRules, toggleRule, addRule, deleteRule, addToast } = useAppStore()
  const [running, setRunning] = useState(false)
  const [runResults, setRunResults] = useState<any[] | null>(null)
  const [showCreate, setShowCreate] = useState(false)
  const [newRule, setNewRule] = useState({ ...BLANK_RULE })
  const [deleteConfirm, setDeleteConfirm] = useState<{ open: boolean; id: string; name: string }>({ open: false, id: '', name: '' })

  useEffect(() => {
    if (rules.length === 0) setRules(DEFAULT_RULES)
  }, [rules.length, setRules])

  const handleRunAll = async () => {
    setRunning(true)
    setRunResults(null)
    try {
      const res = await fetch('/api/rules/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rules: rules.filter(r => r.enabled) })
      }).then(r => r.json())
      const actions = res.data?.actions_taken || []
      setRunResults(actions)
      addToast({
        type: actions.length > 0 ? 'success' : 'info',
        title: `Rules evaluated`,
        message: `${actions.length} action${actions.length !== 1 ? 's' : ''} taken${res.data?.demo ? ' (Demo)' : ''}`
      })
    } catch {
      addToast({ type: 'error', title: 'Rule run failed' })
    } finally {
      setRunning(false)
    }
  }

  const handleAddRule = () => {
    if (!newRule.name.trim()) return
    const rule: AutoRule = {
      ...newRule,
      id: `rule_${Date.now()}`,
      trigger_count: 0,
      created_at: new Date().toISOString(),
    }
    addRule(rule)
    setNewRule({ ...BLANK_RULE })
    setShowCreate(false)
    addToast({ type: 'success', title: 'Rule created', message: rule.name })
  }

  const scaleRules = rules.filter(r => r.type === 'SCALE' || r.type === 'DUPLICATE')
  const killRules = rules.filter(r => r.type === 'PAUSE')
  const otherRules = rules.filter(r => r.type === 'BUDGET_CAP')

  return (
    <div className="p-6 animate-fade-in">
      {/* Header action */}
      <div className="flex items-center gap-3 mb-6 flex-wrap">
        <div className="flex-1">
          <p className="text-xs text-ink-secondary">
            {rules.filter(r => r.enabled).length} of {rules.length} rules active.
            Rules run against all active ad sets using their last {'{'}3-7{'}'}-day insights.
          </p>
        </div>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="flex items-center gap-2 px-4 py-2 border border-surface-3 text-ink-secondary text-sm font-medium rounded-lg hover:bg-surface-1 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Rule
        </button>
        <button
          onClick={handleRunAll}
          disabled={running}
          className="flex items-center gap-2 px-5 py-2 bg-brand-500 text-white text-sm font-semibold rounded-lg hover:bg-brand-600 disabled:opacity-50 transition-colors shadow-sm"
        >
          <Play className={cn('w-4 h-4', running && 'animate-pulse')} />
          {running ? 'Running rules...' : 'Run All Rules Now'}
        </button>
      </div>

      {/* Run Results */}
      {runResults !== null && (
        <div className="mb-6 bg-white rounded-xl border border-surface-3 shadow-card p-5 animate-slide-up">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle2 className="w-4 h-4 text-success" />
            <h3 className="text-sm font-semibold text-ink-primary">Rule Execution Results</h3>
            <button onClick={() => setRunResults(null)} className="ml-auto text-xs text-ink-tertiary hover:text-ink-secondary">Dismiss</button>
          </div>
          {runResults.length === 0 ? (
            <p className="text-sm text-ink-secondary">No rules triggered. All ad sets are within thresholds.</p>
          ) : (
            <div className="space-y-2">
              {runResults.map((r: any, i: number) => (
                <div key={i} className={cn(
                  'flex items-start gap-3 p-3 rounded-lg text-sm',
                  r.action === 'PAUSE' ? 'bg-danger-light/50' :
                  r.action === 'INCREASE_BUDGET' ? 'bg-success-light/50' : 'bg-brand-50'
                )}>
                  <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full shrink-0',
                    r.action === 'PAUSE' ? 'bg-danger-light text-danger' :
                    r.action === 'INCREASE_BUDGET' ? 'bg-success-light text-success-dark' : 'bg-brand-100 text-brand-700'
                  )}>{r.action}</span>
                  <div>
                    <p className="font-medium text-ink-primary">{r.adset_name}</p>
                    <p className="text-xs text-ink-secondary mt-0.5">
                      Rule: {r.rule} · Metric: {r.metric_value?.toFixed(2)}
                      {r.old_budget && r.new_budget && ` · Budget: $${r.old_budget} → $${r.new_budget}`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Create Rule Form */}
      {showCreate && (
        <div className="mb-6 bg-white rounded-xl border border-brand-500/20 shadow-card p-5 animate-slide-up">
          <h3 className="text-sm font-semibold text-ink-primary mb-4">New Auto Rule</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
            <div className="lg:col-span-2">
              <label className="text-xs font-medium text-ink-secondary block mb-1">Rule Name</label>
              <input
                type="text" placeholder="e.g. Scale winners — 20% budget"
                value={newRule.name} onChange={e => setNewRule(p => ({ ...p, name: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-surface-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-ink-secondary block mb-1">Rule Type</label>
              <select value={newRule.type} onChange={e => setNewRule(p => ({ ...p, type: e.target.value as any }))}
                className="w-full px-3 py-2 text-sm border border-surface-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20">
                <option value="SCALE">Scale (increase budget)</option>
                <option value="PAUSE">Kill (pause ad set)</option>
                <option value="DUPLICATE">Duplicate (horizontal scale)</option>
                <option value="BUDGET_CAP">Budget Cap</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-ink-secondary block mb-1">Apply to</label>
              <select value={newRule.entity_type} onChange={e => setNewRule(p => ({ ...p, entity_type: e.target.value as any }))}
                className="w-full px-3 py-2 text-sm border border-surface-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20">
                <option value="ADSET">Ad Sets</option>
                <option value="CAMPAIGN">Campaigns</option>
                <option value="AD">Ads</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-ink-secondary block mb-1">Metric</label>
              <select value={newRule.condition.metric} onChange={e => setNewRule(p => ({ ...p, condition: { ...p.condition, metric: e.target.value as any } }))}
                className="w-full px-3 py-2 text-sm border border-surface-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20">
                {Object.entries(METRIC_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div className="flex gap-2">
              <div className="flex-1">
                <label className="text-xs font-medium text-ink-secondary block mb-1">Operator</label>
                <select value={newRule.condition.operator} onChange={e => setNewRule(p => ({ ...p, condition: { ...p.condition, operator: e.target.value as any } }))}
                  className="w-full px-3 py-2 text-sm border border-surface-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20">
                  {Object.entries(OP_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div className="flex-1">
                <label className="text-xs font-medium text-ink-secondary block mb-1">Value</label>
                <input type="number" step="0.1"
                  value={newRule.condition.value} onChange={e => setNewRule(p => ({ ...p, condition: { ...p.condition, value: +e.target.value } }))}
                  className="w-full px-3 py-2 text-sm border border-surface-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-ink-secondary block mb-1">Min. Spend Threshold ($)</label>
              <input type="number"
                value={newRule.condition.min_spend_threshold || 0} onChange={e => setNewRule(p => ({ ...p, condition: { ...p.condition, min_spend_threshold: +e.target.value } }))}
                className="w-full px-3 py-2 text-sm border border-surface-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-ink-secondary block mb-1">Time Window (days)</label>
              <input type="number" min={1} max={30}
                value={newRule.condition.time_window_days} onChange={e => setNewRule(p => ({ ...p, condition: { ...p.condition, time_window_days: +e.target.value } }))}
                className="w-full px-3 py-2 text-sm border border-surface-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
            {(newRule.action.type === 'INCREASE_BUDGET' || newRule.action.type === 'DECREASE_BUDGET') && (
              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="text-xs font-medium text-ink-secondary block mb-1">Action Value</label>
                  <input type="number" value={newRule.action.value || 20} onChange={e => setNewRule(p => ({ ...p, action: { ...p.action, value: +e.target.value } }))}
                    className="w-full px-3 py-2 text-sm border border-surface-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  />
                </div>
                <div className="flex-1">
                  <label className="text-xs font-medium text-ink-secondary block mb-1">Unit</label>
                  <select value={newRule.action.unit || 'PERCENT'} onChange={e => setNewRule(p => ({ ...p, action: { ...p.action, unit: e.target.value as any } }))}
                    className="w-full px-3 py-2 text-sm border border-surface-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20">
                    <option value="PERCENT">%</option>
                    <option value="ABSOLUTE">$</option>
                  </select>
                </div>
              </div>
            )}
          </div>
          <div className="flex gap-3">
            <button onClick={handleAddRule} disabled={!newRule.name.trim()}
              className="px-4 py-2 bg-brand-500 text-white text-sm font-medium rounded-lg hover:bg-brand-600 disabled:opacity-50 transition-colors">
              Create Rule
            </button>
            <button onClick={() => setShowCreate(false)} className="px-4 py-2 text-sm font-medium text-ink-secondary border border-surface-3 rounded-lg hover:bg-surface-1 transition-colors">
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Rules sections */}
      {[
        { title: 'Scale Rules', icon: <CheckCircle2 className="w-4 h-4 text-success" />, rules: scaleRules, bg: 'text-success-dark' },
        { title: 'Kill Rules', icon: <XCircle className="w-4 h-4 text-danger" />, rules: killRules, bg: 'text-danger' },
        { title: 'Other Rules', icon: <AlertTriangle className="w-4 h-4 text-warning" />, rules: otherRules, bg: 'text-warning-dark' },
      ].map(section => section.rules.length > 0 && (
        <div key={section.title} className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            {section.icon}
            <h2 className={cn('text-sm font-semibold', section.bg)}>{section.title}</h2>
            <span className="text-xs text-ink-tertiary">({section.rules.length})</span>
          </div>
          <div className="space-y-3">
            {section.rules.map(rule => (
              <RuleCard
                key={rule.id}
                rule={rule}
                onToggle={() => toggleRule(rule.id)}
                onDelete={() => setDeleteConfirm({ open: true, id: rule.id, name: rule.name })}
              />
            ))}
          </div>
        </div>
      ))}

      <ConfirmDialog
        open={deleteConfirm.open}
        title="Delete rule?"
        message={`"${deleteConfirm.name}" will be permanently removed.`}
        confirmLabel="Delete"
        variant="danger"
        onConfirm={() => { deleteRule(deleteConfirm.id); setDeleteConfirm({ open: false, id: '', name: '' }) }}
        onCancel={() => setDeleteConfirm(c => ({ ...c, open: false }))}
      />
    </div>
  )
}
