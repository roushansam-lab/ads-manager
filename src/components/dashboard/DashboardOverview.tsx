'use client'
import { useEffect, useCallback } from 'react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend
} from 'recharts'
import {
  TrendingUp, DollarSign, ShoppingCart, Target, Users, Eye, ArrowUpRight, ArrowDownRight, Zap
} from 'lucide-react'
import MetricCard from '@/components/ui/MetricCard'
import { MetricCardSkeleton } from '@/components/ui/Skeleton'
import { useAppStore } from '@/lib/store/app-store'
import { formatCurrency, formatNumber, formatROAS, formatPercent, roasColor } from '@/lib/utils/helpers'
import { cn } from '@/lib/utils/helpers'

const STRATEGY_TIPS = [
  { label: 'Andromeda AI', tip: 'Creative IS targeting. Your hook determines your audience — not interest settings.', color: 'border-l-brand-500' },
  { label: 'Scale Rule', tip: 'Never raise a single ad set budget more than 20% in a 3-day window or you reset learning.', color: 'border-l-success' },
  { label: 'Kill Rule', tip: 'Pause any ad set spending 2× your target CPA with zero purchases — stop the bleed fast.', color: 'border-l-danger' },
  { label: 'Retarget Right', tip: 'Exclude past buyers from prospecting. Overspending on converted users inflates CPA with zero incremental revenue.', color: 'border-l-warning' },
]

export default function DashboardOverview() {
  const { summary, chartData, campaigns, adsets, isLoading, datePreset, setSummary, setChartData, setCampaigns, setAdsets, setLoading, setLastRefresh, addToast } = useAppStore()

  const fetchAll = useCallback(async () => {
    setLoading(true)
    try {
      const [sumRes, chartRes, campRes, adsetRes] = await Promise.all([
        fetch(`/api/account?date_preset=${datePreset}`).then(r => r.json()),
        fetch(`/api/insights?date_preset=${datePreset}`).then(r => r.json()),
        fetch(`/api/campaigns?date_preset=${datePreset}`).then(r => r.json()),
        fetch(`/api/adsets?date_preset=${datePreset}`).then(r => r.json()),
      ])
      if (sumRes.data) setSummary(sumRes.data)
      if (chartRes.data) setChartData(chartRes.data)
      if (campRes.data) setCampaigns(campRes.data)
      if (adsetRes.data) setAdsets(adsetRes.data)
      setLastRefresh(new Date())
      if (sumRes.demo) addToast({ type: 'info', title: 'Demo mode active', message: 'Switch to Live to connect your real Meta account.' })
    } catch {
      addToast({ type: 'error', title: 'Fetch failed', message: 'Could not load data. Check your API credentials.' })
    } finally {
      setLoading(false)
    }
  }, [datePreset, setSummary, setChartData, setCampaigns, setAdsets, setLoading, setLastRefresh, addToast])

  useEffect(() => { fetchAll() }, [fetchAll])

  const winnerAdsets = adsets.filter(a => (a.insights?.roas || 0) >= 2.5 && a.status === 'ACTIVE')
  const loserAdsets = adsets.filter(a => a.status === 'ACTIVE' && a.insights && a.insights.roas < 1.0)

  return (
    <div className="p-6 space-y-6 animate-fade-in">

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading && !summary ? (
          Array.from({ length: 8 }).map((_, i) => <MetricCardSkeleton key={i} />)
        ) : summary ? (
          <>
            <MetricCard
              label="Total ROAS"
              value={formatROAS(summary.total_roas)}
              sub={`${formatCurrency(summary.total_revenue)} revenue`}
              highlight
              icon={<TrendingUp className="w-4 h-4" />}
            />
            <MetricCard
              label="Ad Spend"
              value={formatCurrency(summary.total_spend)}
              sub="This period"
              icon={<DollarSign className="w-4 h-4" />}
            />
            <MetricCard
              label="Purchases"
              value={formatNumber(summary.total_purchases)}
              sub={`Avg CPA ${formatCurrency(summary.avg_cpa)}`}
              icon={<ShoppingCart className="w-4 h-4" />}
            />
            <MetricCard
              label="Revenue"
              value={formatCurrency(summary.total_revenue, true)}
              sub="Purchase value"
              icon={<Target className="w-4 h-4" />}
            />
            <MetricCard
              label="Impressions"
              value={formatNumber(summary.total_impressions, true)}
              icon={<Eye className="w-4 h-4" />}
            />
            <MetricCard
              label="Clicks"
              value={formatNumber(summary.total_clicks, true)}
              sub={`CTR ${formatPercent(summary.avg_ctr)}`}
              icon={<Users className="w-4 h-4" />}
            />
            <MetricCard
              label="Winning Ad Sets"
              value={String(summary.winning_adsets)}
              sub="ROAS ≥ 2.5x"
              icon={<ArrowUpRight className="w-4 h-4 text-success" />}
            />
            <MetricCard
              label="Losing Ad Sets"
              value={String(summary.losing_adsets)}
              sub="ROAS < 1.0x"
              icon={<ArrowDownRight className="w-4 h-4 text-danger" />}
            />
          </>
        ) : null}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* ROAS + Revenue Area Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-surface-3 shadow-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-ink-primary">Revenue vs Spend</h2>
              <p className="text-xs text-ink-tertiary mt-0.5">Daily performance trend</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4361ee" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#4361ee" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="spendGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f2f8" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#8b92a9' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#8b92a9' }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
              <Tooltip
                contentStyle={{ background: '#fff', border: '1px solid #e4e7f0', borderRadius: '10px', fontSize: 12 }}
                formatter={(v: any, n: string) => [`$${Number(v).toFixed(0)}`, n === 'revenue' ? 'Revenue' : 'Spend']}
              />
              <Area type="monotone" dataKey="revenue" stroke="#4361ee" strokeWidth={2} fill="url(#revGrad)" name="revenue" />
              <Area type="monotone" dataKey="spend" stroke="#f59e0b" strokeWidth={2} fill="url(#spendGrad)" name="spend" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* ROAS Bar */}
        <div className="bg-white rounded-xl border border-surface-3 shadow-card p-5">
          <h2 className="text-sm font-semibold text-ink-primary mb-1">ROAS Trend</h2>
          <p className="text-xs text-ink-tertiary mb-4">Daily return on ad spend</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f2f8" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#8b92a9' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#8b92a9' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#fff', border: '1px solid #e4e7f0', borderRadius: '10px', fontSize: 12 }}
                formatter={(v: any) => [`${Number(v).toFixed(2)}x`, 'ROAS']}
              />
              <Bar dataKey="roas" fill="#4361ee" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-3 flex items-center gap-3">
            <div className="flex-1 h-1 bg-surface-2 rounded-full overflow-hidden">
              <div
                className="h-full bg-brand-500 rounded-full"
                style={{ width: `${Math.min(((summary?.total_roas || 0) / 5) * 100, 100)}%` }}
              />
            </div>
            <span className={cn('text-xs font-medium', roasColor(summary?.total_roas || 0))}>
              {formatROAS(summary?.total_roas || 0)} avg
            </span>
          </div>
        </div>
      </div>

      {/* Action alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Scale alerts */}
        <div className="bg-white rounded-xl border border-surface-3 shadow-card p-5">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-6 h-6 rounded-md bg-success-light flex items-center justify-center">
              <ArrowUpRight className="w-3.5 h-3.5 text-success-dark" />
            </div>
            <h2 className="text-sm font-semibold text-ink-primary">Scale Opportunities</h2>
            <span className="ml-auto text-xs font-medium bg-success-light text-success-dark px-2 py-0.5 rounded-full">
              {winnerAdsets.length}
            </span>
          </div>
          {winnerAdsets.length === 0 ? (
            <p className="text-xs text-ink-tertiary">No ad sets qualify for scaling yet. Need ROAS ≥ 2.5x with $50+ spend.</p>
          ) : (
            <div className="space-y-2">
              {winnerAdsets.slice(0, 4).map(adset => (
                <div key={adset.id} className="flex items-center gap-3 py-2 border-b border-surface-2 last:border-0">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-ink-primary truncate">{adset.name}</p>
                    <p className="text-xs text-ink-tertiary">${adset.daily_budget}/day · {adset.insights?.purchases} purchases</p>
                  </div>
                  <span className="text-xs font-semibold text-success-dark bg-success-light px-2 py-0.5 rounded-full shrink-0">
                    {formatROAS(adset.insights?.roas || 0)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Kill alerts */}
        <div className="bg-white rounded-xl border border-surface-3 shadow-card p-5">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-6 h-6 rounded-md bg-danger-light flex items-center justify-center">
              <ArrowDownRight className="w-3.5 h-3.5 text-danger" />
            </div>
            <h2 className="text-sm font-semibold text-ink-primary">Pause Candidates</h2>
            <span className="ml-auto text-xs font-medium bg-danger-light text-danger px-2 py-0.5 rounded-full">
              {loserAdsets.length}
            </span>
          </div>
          {loserAdsets.length === 0 ? (
            <p className="text-xs text-ink-tertiary">All active ad sets are performing above break-even. Keep monitoring.</p>
          ) : (
            <div className="space-y-2">
              {loserAdsets.slice(0, 4).map(adset => (
                <div key={adset.id} className="flex items-center gap-3 py-2 border-b border-surface-2 last:border-0">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-ink-primary truncate">{adset.name}</p>
                    <p className="text-xs text-ink-tertiary">${adset.insights?.spend.toFixed(0)} spent · {adset.insights?.purchases} purchases</p>
                  </div>
                  <span className="text-xs font-semibold text-danger bg-danger-light px-2 py-0.5 rounded-full shrink-0">
                    {formatROAS(adset.insights?.roas || 0)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Strategy tips */}
      <div className="bg-white rounded-xl border border-surface-3 shadow-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <Zap className="w-4 h-4 text-brand-500" />
          <h2 className="text-sm font-semibold text-ink-primary">2026 Dropshipping Strategy — Quick Reference</h2>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {STRATEGY_TIPS.map((tip) => (
            <div key={tip.label} className={cn('border-l-2 pl-3 py-1', tip.color)}>
              <p className="text-xs font-semibold text-ink-primary">{tip.label}</p>
              <p className="text-xs text-ink-secondary mt-0.5 leading-relaxed">{tip.tip}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
