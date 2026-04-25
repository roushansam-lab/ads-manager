export type CampaignObjective = 'OUTCOME_SALES' | 'OUTCOME_TRAFFIC' | 'OUTCOME_AWARENESS' | 'OUTCOME_LEADS'
export type CampaignStatus = 'ACTIVE' | 'PAUSED' | 'DELETED' | 'ARCHIVED'
export type BuyingType = 'AUCTION' | 'RESERVED'
export type DatePreset = 'today' | 'yesterday' | 'last_3d' | 'last_7d' | 'last_14d' | 'last_28d' | 'last_30d' | 'this_month'

export interface MetaCampaign {
  id: string
  name: string
  status: CampaignStatus
  objective: CampaignObjective
  daily_budget?: number
  lifetime_budget?: number
  created_time: string
  updated_time: string
  insights?: CampaignInsights
}

export interface MetaAdSet {
  id: string
  campaign_id: string
  name: string
  status: CampaignStatus
  daily_budget: number
  bid_strategy: string
  optimization_goal: string
  targeting: TargetingSpec
  start_time?: string
  created_time: string
  insights?: AdSetInsights
}

export interface MetaAd {
  id: string
  adset_id: string
  campaign_id: string
  name: string
  status: CampaignStatus
  creative: AdCreative
  created_time: string
  insights?: AdInsights
}

export interface AdCreative {
  id: string
  name: string
  body?: string
  title?: string
  image_url?: string
  call_to_action_type?: string
}

export interface TargetingSpec {
  age_min?: number
  age_max?: number
  genders?: number[]
  geo_locations?: {
    countries?: string[]
    cities?: { key: string; name: string; country?: string }[]
  }
  interests?: { id: string; name: string }[]
  behaviors?: { id: string; name: string }[]
  custom_audiences?: { id: string; name: string }[]
}

export interface CampaignInsights {
  impressions: number
  clicks: number
  spend: number
  purchases: number
  purchase_value: number
  roas: number
  ctr: number
  cpc: number
  cpm: number
  cpp: number
  reach: number
  frequency: number
  date_start: string
  date_stop: string
}

export interface AdSetInsights extends CampaignInsights {
  adset_id?: string
  adset_name?: string
}

export interface AdInsights extends CampaignInsights {
  ad_id?: string
  ad_name?: string
}

export interface AutoRule {
  id: string
  name: string
  type: 'SCALE' | 'PAUSE' | 'DUPLICATE' | 'BUDGET_CAP'
  entity_type: 'CAMPAIGN' | 'ADSET' | 'AD'
  condition: RuleCondition
  action: RuleAction
  enabled: boolean
  last_triggered?: string
  trigger_count: number
  created_at: string
}

export interface RuleCondition {
  metric: 'roas' | 'cpa' | 'ctr' | 'spend' | 'cpm' | 'impressions' | 'purchases'
  operator: 'gt' | 'lt' | 'gte' | 'lte' | 'eq'
  value: number
  time_window_days: number
  min_spend_threshold?: number
}

export interface RuleAction {
  type: 'INCREASE_BUDGET' | 'DECREASE_BUDGET' | 'PAUSE' | 'ENABLE' | 'DUPLICATE' | 'NOTIFY'
  value?: number
  unit?: 'PERCENT' | 'ABSOLUTE'
  notification_message?: string
}

export interface PerformanceSummary {
  total_spend: number
  total_revenue: number
  total_roas: number
  total_purchases: number
  avg_cpa: number
  total_impressions: number
  total_clicks: number
  avg_ctr: number
  active_campaigns: number
  active_adsets: number
  winning_adsets: number
  losing_adsets: number
}

export interface ChartDataPoint {
  date: string
  spend: number
  revenue: number
  roas: number
  purchases: number
}

export interface MetaAPIError {
  message: string
  type: string
  code: number
  fbtrace_id: string
}

export interface Toast {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  title: string
  message?: string
}
