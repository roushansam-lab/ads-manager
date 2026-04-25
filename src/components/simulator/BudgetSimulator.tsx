'use client'
import { useState, useMemo } from 'react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { Calculator, TrendingUp, AlertTriangle, CheckCircle2, Info } from 'lucide-react'
import { formatCurrency, formatNumber, formatROAS, scaleBudget } from '@/lib/utils/helpers'
import { cn } from '@/lib/utils/helpers'

interface SimInput {
  dailyBudget: number
  productPrice: number
  productCost: number
  convRate: number
  cpm: number
  ctr: number
  days: number
}

interface SimResult {
  impressions: number
  clicks: number
  orders: number
  revenue: number
  adSpend: number
  cogs: number
  grossProfit: number
  roas: number
  cpa: number
  profitMargin: number
}

function calcSim(inp: SimInput): SimResult {
  const impressions = Math.round((inp.dailyBudget / inp.cpm) * 1000)
  const clicks = Math.round(impressions * (inp.ctr / 100))
  const orders = Math.round(clicks * (inp.convRate / 100))
  const revenue = orders * inp.productPrice
  const adSpend = inp.dailyBudget
  const cogs = orders * inp.productCost
  const grossProfit = revenue - adSpend - cogs
  const roas = adSpend > 0 ? revenue / adSpend : 0
  const cpa = orders > 0 ? adSpend / orders : 0
  const profitMargin = revenue > 0 ? (grossProfit / revenue) * 100 : 0
  return { impressions, clicks, orders, revenue, adSpend, cogs, grossProfit, roas, cpa, profitMargin }
}

function Slider({ label, value, min, max, step, unit, onChange }: {
  label: string; value: number; min: number; max: number; step: number; unit: string; onChange: (v: number) => void
}) {
  return (
    <div className="mb-4">
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-xs font-medium text-ink-secondary">{label}</label>
        <span className="text-sm font-semibold text-ink-primary">{unit === '$' ? `$${value}` : `${value}${unit}`}</span>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(+e.target.value)}
        className="w-full h-1.5 bg-surface-2 rounded-full appearance-none cursor-pointer accent-brand-500"
      />
      <div className="flex justify-between text-xs text-ink-tertiary mt-0.5">
        <span>{unit === '$' ? `$${min}` : `${min}${unit}`}</span>
        <span>{unit === '$' ? `$${max}` : `${max}${unit}`}</span>
      </div>
    </div>
  )
}

export default function BudgetSimulator() {
  const [inp, setInp] = useState<SimInput>({
    dailyBudget: 100,
    productPrice: 35,
    productCost: 12,
    convRate: 2.0,
    cpm: 15,
    ctr: 2.0,
    days: 14,
  })

  const result = useMemo(() => calcSim(inp), [inp])

  const set = (key: keyof SimInput) => (v: number) => setInp(p => ({ ...p, [key]: v }))

  // Projection chart: daily data for `days` days
  const projectionData = useMemo(() => {
    return Array.from({ length: inp.days }, (_, i) => {
      const day = i + 1
      const r = calcSim(inp)
      const cumSpend = inp.dailyBudget * day
      const cumRevenue = r.revenue * day
      const cumProfit = r.grossProfit * day
      return { day: `D${day}`, spend: Math.round(cumSpend), revenue: Math.round(cumRevenue), profit: Math.round(cumProfit) }
    })
  }, [inp])

  const scaleLadder = scaleBudget(inp.dailyBudget)

  const statusColor = result.roas >= 3 ? 'success' : result.roas >= 2 ? 'warning' : result.roas >= 1 ? 'warning' : 'danger'
  const statusLabel = result.roas >= 3 ? 'Highly Profitable — Scale Now' : result.roas >= 2 ? 'Profitable — Optimise & Scale' : result.roas >= 1 ? 'Breaking Even — Improve First' : 'Unprofitable — Do Not Scale'

  return (
    <div className="p-6 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Inputs */}
        <div className="lg:col-span-1 bg-white rounded-xl border border-surface-3 shadow-card p-5">
          <div className="flex items-center gap-2 mb-5">
            <Calculator className="w-4 h-4 text-brand-500" />
            <h2 className="text-sm font-semibold text-ink-primary">Campaign Variables</h2>
          </div>

          <Slider label="Daily Budget" value={inp.dailyBudget} min={10} max={1000} step={10} unit="$" onChange={set('dailyBudget')} />
          <Slider label="Product Selling Price" value={inp.productPrice} min={5} max={500} step={5} unit="$" onChange={set('productPrice')} />
          <Slider label="Product Cost (COGS)" value={inp.productCost} min={1} max={250} step={1} unit="$" onChange={set('productCost')} />
          <Slider label="Conversion Rate" value={inp.convRate} min={0.1} max={10} step={0.1} unit="%" onChange={set('convRate')} />
          <Slider label="CPM (Cost per 1k impressions)" value={inp.cpm} min={3} max={60} step={1} unit="$" onChange={set('cpm')} />
          <Slider label="CTR (Click-through rate)" value={inp.ctr} min={0.1} max={8} step={0.1} unit="%" onChange={set('ctr')} />
          <Slider label="Projection Days" value={inp.days} min={3} max={90} step={1} unit="d" onChange={set('days')} />
        </div>

        {/* Results */}
        <div className="lg:col-span-2 space-y-4">
          {/* Status banner */}
          <div className={cn(
            'rounded-xl p-4 flex items-center gap-3',
            statusColor === 'success' ? 'bg-success-light border border-success/20' :
            statusColor === 'warning' ? 'bg-warning-light border border-warning/20' :
            'bg-danger-light border border-danger/20'
          )}>
            {statusColor === 'success' ? <CheckCircle2 className="w-5 h-5 text-success shrink-0" /> :
             statusColor === 'warning' ? <AlertTriangle className="w-5 h-5 text-warning shrink-0" /> :
             <AlertTriangle className="w-5 h-5 text-danger shrink-0" />}
            <div>
              <p className={cn('text-sm font-semibold',
                statusColor === 'success' ? 'text-success-dark' :
                statusColor === 'warning' ? 'text-warning-dark' : 'text-danger'
              )}>{statusLabel}</p>
              <p className="text-xs opacity-80 mt-0.5">
                {result.roas >= 3 ? 'Increase budget 20% every 3-4 days. Duplicate top adsets horizontally.' :
                 result.roas >= 2 ? 'Test new creatives to push ROAS above 3x before aggressive scaling.' :
                 result.roas >= 1 ? 'Product-market fit exists. Improve landing page CVR or reduce CPM.' :
                 'Pause immediately. Diagnose creative hook, audience, and product-page friction.'}
              </p>
            </div>
          </div>

          {/* Daily metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: 'Daily ROAS', value: formatROAS(result.roas), highlight: true },
              { label: 'Daily Profit', value: formatCurrency(result.grossProfit), sub: result.grossProfit >= 0 ? 'Positive' : 'Negative' },
              { label: 'Daily Orders', value: String(result.orders), sub: `CPA ${formatCurrency(result.cpa)}` },
              { label: 'Daily Revenue', value: formatCurrency(result.revenue) },
              { label: 'Impressions', value: formatNumber(result.impressions, true) },
              { label: 'Clicks', value: formatNumber(result.clicks, true) },
              { label: 'Ad Spend', value: formatCurrency(result.adSpend) },
              { label: 'Profit Margin', value: `${result.profitMargin.toFixed(1)}%` },
            ].map(m => (
              <div key={m.label} className={cn(
                'bg-white rounded-xl border border-surface-3 shadow-card p-3',
                m.highlight && result.roas >= 2.5 ? 'border-success/30 bg-success-light/30' :
                m.highlight && result.roas < 1 ? 'border-danger/30 bg-danger-light/30' : ''
              )}>
                <p className="text-xs text-ink-tertiary mb-1">{m.label}</p>
                <p className={cn('text-lg font-semibold',
                  m.label === 'Daily ROAS' ? (result.roas >= 2.5 ? 'text-success-dark' : result.roas >= 1 ? 'text-warning-dark' : 'text-danger') :
                  m.label === 'Daily Profit' ? (result.grossProfit >= 0 ? 'text-success-dark' : 'text-danger') : 'text-ink-primary'
                )}>{m.value}</p>
                {m.sub && <p className="text-xs text-ink-tertiary mt-0.5">{m.sub}</p>}
              </div>
            ))}
          </div>

          {/* Projection chart */}
          <div className="bg-white rounded-xl border border-surface-3 shadow-card p-5">
            <h3 className="text-sm font-semibold text-ink-primary mb-1">
              {inp.days}-Day Cumulative Projection
            </h3>
            <p className="text-xs text-ink-tertiary mb-4">
              Projected total: Revenue {formatCurrency(result.revenue * inp.days)} · Spend {formatCurrency(inp.dailyBudget * inp.days)} · Profit {formatCurrency(result.grossProfit * inp.days)}
            </p>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={projectionData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="revG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4361ee" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#4361ee" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="profG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f2f8" />
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#8b92a9' }} axisLine={false} tickLine={false} interval={Math.floor(inp.days / 7)} />
                <YAxis tick={{ fontSize: 10, fill: '#8b92a9' }} axisLine={false} tickLine={false} tickFormatter={v => `$${v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}`} />
                <Tooltip
                  contentStyle={{ background: '#fff', border: '1px solid #e4e7f0', borderRadius: '10px', fontSize: 12 }}
                  formatter={(v: any, n: string) => [`$${Number(v).toFixed(0)}`, n === 'revenue' ? 'Revenue' : n === 'spend' ? 'Ad Spend' : 'Gross Profit']}
                />
                <ReferenceLine y={0} stroke="#e4e7f0" strokeDasharray="3 3" />
                <Area type="monotone" dataKey="revenue" stroke="#4361ee" strokeWidth={2} fill="url(#revG)" name="revenue" />
                <Area type="monotone" dataKey="profit" stroke="#10b981" strokeWidth={2} fill="url(#profG)" name="profit" />
                <Area type="monotone" dataKey="spend" stroke="#f59e0b" strokeWidth={1.5} fill="none" strokeDasharray="4 2" name="spend" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Scale ladder */}
          <div className="bg-white rounded-xl border border-surface-3 shadow-card p-5">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="w-4 h-4 text-success" />
              <h3 className="text-sm font-semibold text-ink-primary">Budget Scale Ladder (20% Rule)</h3>
              <span className="ml-auto text-xs text-ink-tertiary flex items-center gap-1">
                <Info className="w-3 h-3" /> Raise every 3-4 days only
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {scaleLadder.map((step, i) => (
                <button
                  key={step}
                  onClick={() => setInp(p => ({ ...p, dailyBudget: step }))}
                  className={cn(
                    'px-3 py-2 rounded-lg text-sm font-medium border transition-all',
                    i === 0 ? 'bg-brand-500 text-white border-brand-500' :
                    step === inp.dailyBudget ? 'bg-brand-50 text-brand-600 border-brand-500/40' :
                    'border-surface-3 text-ink-secondary hover:border-brand-500/30 hover:text-brand-600'
                  )}
                >
                  ${step}
                  {i === 0 && <span className="text-xs opacity-70 ml-1">current</span>}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
