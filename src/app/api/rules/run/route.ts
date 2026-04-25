import { NextRequest, NextResponse } from 'next/server'
import { MOCK_ADSETS } from '@/lib/meta-api/mock-data'

export async function POST(req: NextRequest) {
  const body = await req.json()
  const rules = body.rules || []
  const isDemoMode = !process.env.META_ACCESS_TOKEN || process.env.META_ACCESS_TOKEN === 'your_long_lived_access_token_here'

  if (isDemoMode) {
    // Simulate rule evaluation on mock data
    const actions_taken: any[] = []
    for (const adset of MOCK_ADSETS) {
      if (!adset.insights) continue
      for (const rule of rules) {
        if (!rule.enabled) continue
        const { condition, action } = rule
        const metrics: Record<string, number> = {
          roas: adset.insights.roas,
          cpa: adset.insights.cpp,
          ctr: adset.insights.ctr,
          spend: adset.insights.spend,
          cpm: adset.insights.cpm,
          impressions: adset.insights.impressions,
          purchases: adset.insights.purchases,
        }
        const val = metrics[condition.metric] ?? 0
        const minSpend = condition.min_spend_threshold || 0
        if (adset.insights.spend < minSpend) continue
        let met = false
        if (condition.operator === 'gt') met = val > condition.value
        else if (condition.operator === 'gte') met = val >= condition.value
        else if (condition.operator === 'lt') met = val < condition.value
        else if (condition.operator === 'lte') met = val <= condition.value
        if (!met) continue
        actions_taken.push({
          adset_id: adset.id,
          adset_name: adset.name,
          rule: rule.name,
          action: action.type,
          metric_value: val,
          old_budget: adset.daily_budget,
          new_budget: action.type === 'INCREASE_BUDGET' ? Math.round(adset.daily_budget * 1.2) : undefined,
        })
      }
    }
    return NextResponse.json({ data: { actions_taken, demo: true } })
  }

  try {
    const { metaAPI } = await import('@/lib/meta-api/client')
    const adsets = await metaAPI.getAdSets(undefined, 'last_3d')
    const result = await metaAPI.evaluateAndApplyRules(rules, adsets)
    return NextResponse.json({ data: result })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
