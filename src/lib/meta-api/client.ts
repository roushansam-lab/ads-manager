import axios, { AxiosInstance } from 'axios'
import type { MetaCampaign, MetaAdSet, MetaAd, CampaignInsights, AdSetInsights, PerformanceSummary, DatePreset, MetaAPIError } from '@/types/meta'

const API_VERSION = process.env.META_API_VERSION || 'v20.0'
const BASE_URL = `https://graph.facebook.com/${API_VERSION}`
const ACCESS_TOKEN = process.env.META_ACCESS_TOKEN || ''
const AD_ACCOUNT_ID = process.env.META_AD_ACCOUNT_ID || ''

class MetaAPIClient {
  private client: AxiosInstance

  constructor() {
    this.client = axios.create({
      baseURL: BASE_URL,
      params: { access_token: ACCESS_TOKEN },
      timeout: 30000,
    })

    this.client.interceptors.response.use(
      (res) => res,
      (err) => {
        const metaError: MetaAPIError = err.response?.data?.error || {
          message: err.message,
          type: 'NetworkError',
          code: 0,
          fbtrace_id: '',
        }
        throw new Error(`Meta API Error [${metaError.code}]: ${metaError.message}`)
      }
    )
  }

  // ─── CAMPAIGNS ─────────────────────────────────────────

  async getCampaigns(datePreset: DatePreset = 'last_7d'): Promise<MetaCampaign[]> {
    const fields = [
      'id', 'name', 'status', 'objective', 'daily_budget', 'lifetime_budget',
      'created_time', 'updated_time',
      `insights.date_preset(${datePreset}){impressions,clicks,spend,purchase_roas,actions,action_values,ctr,cpc,cpm,reach,frequency}`
    ].join(',')

    const res = await this.client.get(`/${AD_ACCOUNT_ID}/campaigns`, {
      params: { fields, limit: 50 }
    })

    return res.data.data.map((c: any) => this.parseCampaignInsights(c))
  }

  async getCampaign(id: string): Promise<MetaCampaign> {
    const fields = 'id,name,status,objective,daily_budget,lifetime_budget,created_time,updated_time'
    const res = await this.client.get(`/${id}`, { params: { fields } })
    return res.data
  }

  async createCampaign(params: {
    name: string
    objective: string
    status?: string
    daily_budget?: number
    special_ad_categories?: string[]
  }): Promise<{ id: string }> {
    const res = await this.client.post(`/${AD_ACCOUNT_ID}/campaigns`, {
      name: params.name,
      objective: params.objective,
      status: params.status || 'PAUSED',
      daily_budget: params.daily_budget ? Math.round(params.daily_budget * 100) : undefined,
      special_ad_categories: params.special_ad_categories || [],
    })
    return res.data
  }

  async updateCampaignStatus(id: string, status: string): Promise<boolean> {
    await this.client.post(`/${id}`, { status })
    return true
  }

  async updateCampaignBudget(id: string, dailyBudget: number): Promise<boolean> {
    await this.client.post(`/${id}`, { daily_budget: Math.round(dailyBudget * 100) })
    return true
  }

  async deleteCampaign(id: string): Promise<boolean> {
    await this.client.delete(`/${id}`)
    return true
  }

  // ─── AD SETS ───────────────────────────────────────────

  async getAdSets(campaignId?: string, datePreset: DatePreset = 'last_7d'): Promise<MetaAdSet[]> {
    const fields = [
      'id', 'name', 'status', 'campaign_id', 'daily_budget', 'bid_strategy',
      'optimization_goal', 'targeting', 'start_time', 'created_time',
      `insights.date_preset(${datePreset}){impressions,clicks,spend,purchase_roas,actions,action_values,ctr,cpc,cpm,reach,frequency}`
    ].join(',')

    const endpoint = campaignId ? `/${campaignId}/adsets` : `/${AD_ACCOUNT_ID}/adsets`
    const res = await this.client.get(endpoint, { params: { fields, limit: 100 } })
    return res.data.data.map((a: any) => this.parseAdSetInsights(a))
  }

  async createAdSet(params: {
    campaign_id: string
    name: string
    daily_budget: number
    optimization_goal?: string
    bid_strategy?: string
    targeting?: object
    status?: string
    pixel_id?: string
  }): Promise<{ id: string }> {
    const res = await this.client.post(`/${AD_ACCOUNT_ID}/adsets`, {
      campaign_id: params.campaign_id,
      name: params.name,
      daily_budget: Math.round(params.daily_budget * 100),
      optimization_goal: params.optimization_goal || 'OFFSITE_CONVERSIONS',
      bid_strategy: params.bid_strategy || 'LOWEST_COST_WITHOUT_CAP',
      targeting: params.targeting || { geo_locations: { countries: ['IN'] }, age_min: 18, age_max: 65 },
      status: params.status || 'PAUSED',
      promoted_object: params.pixel_id
        ? { pixel_id: params.pixel_id, custom_event_type: 'PURCHASE' }
        : undefined,
    })
    return res.data
  }

  async updateAdSetBudget(id: string, dailyBudget: number): Promise<boolean> {
    await this.client.post(`/${id}`, { daily_budget: Math.round(dailyBudget * 100) })
    return true
  }

  async updateAdSetStatus(id: string, status: string): Promise<boolean> {
    await this.client.post(`/${id}`, { status })
    return true
  }

  async duplicateAdSet(id: string, newName: string, newBudget?: number): Promise<{ id: string }> {
    // Meta supports copy endpoint
    const res = await this.client.post(`/${id}/copies`, {
      campaign_id: undefined, // keeps same campaign
      rename_options: { rename_suffix: ` - ${newName}` },
      status_option: 'PAUSED',
    })
    const newId = res.data.copied_adset_id
    if (newBudget) await this.updateAdSetBudget(newId, newBudget)
    return { id: newId }
  }

  async deleteAdSet(id: string): Promise<boolean> {
    await this.client.delete(`/${id}`)
    return true
  }

  // ─── ADS ──────────────────────────────────────────────

  async getAds(adsetId: string, datePreset: DatePreset = 'last_7d'): Promise<MetaAd[]> {
    const fields = [
      'id', 'name', 'status', 'adset_id', 'campaign_id', 'creative{id,name,body,title,thumbnail_url}',
      'created_time',
      `insights.date_preset(${datePreset}){impressions,clicks,spend,purchase_roas,actions,action_values,ctr,cpc,cpm}`
    ].join(',')

    const res = await this.client.get(`/${adsetId}/ads`, { params: { fields } })
    return res.data.data
  }

  // ─── INSIGHTS ──────────────────────────────────────────

  async getAccountInsights(datePreset: DatePreset = 'last_7d'): Promise<CampaignInsights> {
    const fields = 'impressions,clicks,spend,purchase_roas,actions,action_values,ctr,cpc,cpm,reach,frequency'
    const res = await this.client.get(`/${AD_ACCOUNT_ID}/insights`, {
      params: { fields, date_preset: datePreset, level: 'account' }
    })
    return this.parseRawInsights(res.data.data[0] || {})
  }

  async getInsightsTimeSeries(datePreset: DatePreset = 'last_30d'): Promise<any[]> {
    const fields = 'impressions,clicks,spend,purchase_roas,actions,action_values'
    const res = await this.client.get(`/${AD_ACCOUNT_ID}/insights`, {
      params: { fields, date_preset: datePreset, time_increment: 1, level: 'account' }
    })
    return (res.data.data || []).map((d: any) => ({
      date: d.date_start,
      spend: parseFloat(d.spend || '0'),
      revenue: this.extractActionValue(d, 'offsite_conversion.fb_pixel_purchase'),
      roas: parseFloat(d.purchase_roas?.[0]?.value || '0'),
      purchases: this.extractActionCount(d, 'offsite_conversion.fb_pixel_purchase'),
    }))
  }

  async getPerformanceSummary(datePreset: DatePreset = 'last_7d'): Promise<PerformanceSummary> {
    const [campaigns, adsets] = await Promise.all([
      this.getCampaigns(datePreset),
      this.getAdSets(undefined, datePreset),
    ])

    const active_campaigns = campaigns.filter(c => c.status === 'ACTIVE').length
    const active_adsets = adsets.filter(a => a.status === 'ACTIVE').length
    const winning_adsets = adsets.filter(a => (a.insights?.roas || 0) >= 2.5).length
    const losing_adsets = adsets.filter(a => {
      const s = a.insights
      return s && s.spend > 0 && s.roas < 1.0
    }).length

    const totals = adsets.reduce((acc, a) => {
      const ins = a.insights
      if (!ins) return acc
      return {
        spend: acc.spend + ins.spend,
        revenue: acc.revenue + ins.purchase_value,
        purchases: acc.purchases + ins.purchases,
        impressions: acc.impressions + ins.impressions,
        clicks: acc.clicks + ins.clicks,
      }
    }, { spend: 0, revenue: 0, purchases: 0, impressions: 0, clicks: 0 })

    return {
      total_spend: totals.spend,
      total_revenue: totals.revenue,
      total_roas: totals.spend > 0 ? totals.revenue / totals.spend : 0,
      total_purchases: totals.purchases,
      avg_cpa: totals.purchases > 0 ? totals.spend / totals.purchases : 0,
      total_impressions: totals.impressions,
      total_clicks: totals.clicks,
      avg_ctr: totals.impressions > 0 ? (totals.clicks / totals.impressions) * 100 : 0,
      active_campaigns,
      active_adsets,
      winning_adsets,
      losing_adsets,
    }
  }

  // ─── AUTO RULE ENGINE ──────────────────────────────────

  async evaluateAndApplyRules(rules: any[], adsets: MetaAdSet[]): Promise<{
    actions_taken: { adset_id: string; adset_name: string; rule: string; action: string; old_value?: number; new_value?: number }[]
  }> {
    const actions_taken = []

    for (const adset of adsets) {
      if (!adset.insights) continue
      const ins = adset.insights

      for (const rule of rules) {
        if (!rule.enabled) continue
        const { condition, action } = rule
        const metricValue = this.getMetricValue(ins, condition.metric)
        const minSpend = condition.min_spend_threshold || 0

        if (ins.spend < minSpend) continue

        const conditionMet = this.evaluateCondition(metricValue, condition.operator, condition.value)
        if (!conditionMet) continue

        try {
          if (action.type === 'INCREASE_BUDGET' && action.value) {
            const increase = action.unit === 'PERCENT'
              ? adset.daily_budget * (1 + action.value / 100)
              : adset.daily_budget + action.value
            const capped = Math.min(increase, adset.daily_budget * 1.2) // Hard 20% cap
            await this.updateAdSetBudget(adset.id, capped)
            actions_taken.push({
              adset_id: adset.id,
              adset_name: adset.name,
              rule: rule.name,
              action: `Budget increased 20%`,
              old_value: adset.daily_budget,
              new_value: Math.round(capped),
            })
          } else if (action.type === 'PAUSE') {
            await this.updateAdSetStatus(adset.id, 'PAUSED')
            actions_taken.push({
              adset_id: adset.id,
              adset_name: adset.name,
              rule: rule.name,
              action: 'Ad set paused',
            })
          } else if (action.type === 'DUPLICATE') {
            const newBudget = adset.daily_budget * 1.2
            await this.duplicateAdSet(adset.id, `Scale ${new Date().toLocaleDateString()}`, newBudget)
            actions_taken.push({
              adset_id: adset.id,
              adset_name: adset.name,
              rule: rule.name,
              action: 'Ad set duplicated (horizontal scale)',
            })
          }
        } catch (err) {
          console.error(`Rule "${rule.name}" failed for adset ${adset.id}:`, err)
        }
      }
    }

    return { actions_taken }
  }

  // ─── PRIVATE HELPERS ───────────────────────────────────

  private parseCampaignInsights(raw: any): MetaCampaign {
    const ins = raw.insights?.data?.[0]
    return {
      ...raw,
      daily_budget: raw.daily_budget ? parseInt(raw.daily_budget) / 100 : undefined,
      lifetime_budget: raw.lifetime_budget ? parseInt(raw.lifetime_budget) / 100 : undefined,
      insights: ins ? this.parseRawInsights(ins) : undefined,
    }
  }

  private parseAdSetInsights(raw: any): MetaAdSet {
    const ins = raw.insights?.data?.[0]
    return {
      ...raw,
      daily_budget: raw.daily_budget ? parseInt(raw.daily_budget) / 100 : 0,
      insights: ins ? this.parseRawInsights(ins) : undefined,
    }
  }

  private parseRawInsights(raw: any): CampaignInsights {
    const purchases = this.extractActionCount(raw, 'offsite_conversion.fb_pixel_purchase')
    const purchaseValue = this.extractActionValue(raw, 'offsite_conversion.fb_pixel_purchase')
    const spend = parseFloat(raw.spend || '0')

    return {
      impressions: parseInt(raw.impressions || '0'),
      clicks: parseInt(raw.clicks || '0'),
      spend,
      purchases,
      purchase_value: purchaseValue,
      roas: spend > 0 ? purchaseValue / spend : 0,
      ctr: parseFloat(raw.ctr || '0'),
      cpc: parseFloat(raw.cpc || '0'),
      cpm: parseFloat(raw.cpm || '0'),
      cpp: purchases > 0 ? spend / purchases : 0,
      reach: parseInt(raw.reach || '0'),
      frequency: parseFloat(raw.frequency || '0'),
      date_start: raw.date_start || '',
      date_stop: raw.date_stop || '',
    }
  }

  private extractActionCount(raw: any, actionType: string): number {
    const action = (raw.actions || []).find((a: any) => a.action_type === actionType)
    return action ? parseInt(action.value || '0') : 0
  }

  private extractActionValue(raw: any, actionType: string): number {
    const action = (raw.action_values || []).find((a: any) => a.action_type === actionType)
    return action ? parseFloat(action.value || '0') : 0
  }

  private getMetricValue(insights: CampaignInsights, metric: string): number {
    const map: Record<string, number> = {
      roas: insights.roas,
      cpa: insights.cpp,
      ctr: insights.ctr,
      spend: insights.spend,
      cpm: insights.cpm,
      impressions: insights.impressions,
      purchases: insights.purchases,
    }
    return map[metric] ?? 0
  }

  private evaluateCondition(value: number, operator: string, threshold: number): boolean {
    switch (operator) {
      case 'gt': return value > threshold
      case 'gte': return value >= threshold
      case 'lt': return value < threshold
      case 'lte': return value <= threshold
      case 'eq': return value === threshold
      default: return false
    }
  }
}

export const metaAPI = new MetaAPIClient()
export default metaAPI
