import type { MetaCampaign, MetaAdSet, PerformanceSummary, ChartDataPoint, AutoRule } from '@/types/meta'

export const MOCK_CAMPAIGNS: MetaCampaign[] = [
  {
    id: 'camp_001',
    name: 'ASC+ — Wireless Earbuds [BROAD]',
    status: 'ACTIVE',
    objective: 'OUTCOME_SALES',
    daily_budget: 150,
    created_time: '2026-04-01T10:00:00Z',
    updated_time: '2026-04-24T06:00:00Z',
    insights: {
      impressions: 284500,
      clicks: 5690,
      spend: 1050,
      purchases: 87,
      purchase_value: 4263,
      roas: 4.06,
      ctr: 2.0,
      cpc: 0.18,
      cpm: 3.69,
      cpp: 12.07,
      reach: 198000,
      frequency: 1.44,
      date_start: '2026-04-17',
      date_stop: '2026-04-24',
    }
  },
  {
    id: 'camp_002',
    name: 'ASC+ — Posture Corrector [LAL 1%]',
    status: 'ACTIVE',
    objective: 'OUTCOME_SALES',
    daily_budget: 100,
    created_time: '2026-04-08T10:00:00Z',
    updated_time: '2026-04-24T06:00:00Z',
    insights: {
      impressions: 142000,
      clicks: 2698,
      spend: 700,
      purchases: 31,
      purchase_value: 1395,
      roas: 1.99,
      ctr: 1.9,
      cpc: 0.26,
      cpm: 4.93,
      cpp: 22.58,
      reach: 101000,
      frequency: 1.41,
      date_start: '2026-04-17',
      date_stop: '2026-04-24',
    }
  },
  {
    id: 'camp_003',
    name: 'Retarget — Abandoned Cart [All Products]',
    status: 'ACTIVE',
    objective: 'OUTCOME_SALES',
    daily_budget: 50,
    created_time: '2026-04-10T10:00:00Z',
    updated_time: '2026-04-24T06:00:00Z',
    insights: {
      impressions: 38200,
      clicks: 1146,
      spend: 350,
      purchases: 42,
      purchase_value: 2100,
      roas: 6.0,
      ctr: 3.0,
      cpc: 0.31,
      cpm: 9.16,
      cpp: 8.33,
      reach: 15000,
      frequency: 2.55,
      date_start: '2026-04-17',
      date_stop: '2026-04-24',
    }
  },
  {
    id: 'camp_004',
    name: 'TEST — Smart Water Bottle [Interest]',
    status: 'PAUSED',
    objective: 'OUTCOME_SALES',
    daily_budget: 30,
    created_time: '2026-04-20T10:00:00Z',
    updated_time: '2026-04-22T09:00:00Z',
    insights: {
      impressions: 12000,
      clicks: 180,
      spend: 60,
      purchases: 1,
      purchase_value: 29,
      roas: 0.48,
      ctr: 1.5,
      cpc: 0.33,
      cpm: 5.0,
      cpp: 60,
      reach: 10000,
      frequency: 1.2,
      date_start: '2026-04-17',
      date_stop: '2026-04-24',
    }
  },
]

export const MOCK_ADSETS: MetaAdSet[] = [
  {
    id: 'adset_001', campaign_id: 'camp_001',
    name: 'Broad — Video Hook A (Pain point)', status: 'ACTIVE',
    daily_budget: 60, bid_strategy: 'LOWEST_COST_WITHOUT_CAP',
    optimization_goal: 'OFFSITE_CONVERSIONS',
    targeting: { age_min: 18, age_max: 55, geo_locations: { countries: ['IN', 'US'] } },
    created_time: '2026-04-01T10:00:00Z',
    insights: {
      impressions: 98400, clicks: 2165, spend: 420, purchases: 38, purchase_value: 1862,
      roas: 4.43, ctr: 2.2, cpc: 0.19, cpm: 4.27, cpp: 11.05, reach: 72000, frequency: 1.37,
      date_start: '2026-04-17', date_stop: '2026-04-24'
    }
  },
  {
    id: 'adset_002', campaign_id: 'camp_001',
    name: 'LAL 1% — UGC Testimonial', status: 'ACTIVE',
    daily_budget: 50, bid_strategy: 'LOWEST_COST_WITHOUT_CAP',
    optimization_goal: 'OFFSITE_CONVERSIONS',
    targeting: { age_min: 22, age_max: 50, geo_locations: { countries: ['IN'] } },
    created_time: '2026-04-01T10:00:00Z',
    insights: {
      impressions: 72100, clicks: 1514, spend: 360, purchases: 31, purchase_value: 1519,
      roas: 4.22, ctr: 2.1, cpc: 0.24, cpm: 4.99, cpp: 11.61, reach: 54000, frequency: 1.34,
      date_start: '2026-04-17', date_stop: '2026-04-24'
    }
  },
  {
    id: 'adset_003', campaign_id: 'camp_001',
    name: 'Broad — Static Image Carousel', status: 'ACTIVE',
    daily_budget: 40, bid_strategy: 'LOWEST_COST_WITHOUT_CAP',
    optimization_goal: 'OFFSITE_CONVERSIONS',
    targeting: { age_min: 18, age_max: 65, geo_locations: { countries: ['IN'] } },
    created_time: '2026-04-05T10:00:00Z',
    insights: {
      impressions: 114000, clicks: 2011, spend: 270, purchases: 18, purchase_value: 882,
      roas: 3.27, ctr: 1.76, cpc: 0.13, cpm: 2.37, cpp: 15.0, reach: 88000, frequency: 1.3,
      date_start: '2026-04-17', date_stop: '2026-04-24'
    }
  },
  {
    id: 'adset_004', campaign_id: 'camp_002',
    name: 'Interest: Fitness — Founder Video', status: 'ACTIVE',
    daily_budget: 55, bid_strategy: 'LOWEST_COST_WITHOUT_CAP',
    optimization_goal: 'OFFSITE_CONVERSIONS',
    targeting: { age_min: 25, age_max: 55, interests: [{ id: '6003107902433', name: 'Fitness' }], geo_locations: { countries: ['IN'] } },
    created_time: '2026-04-08T10:00:00Z',
    insights: {
      impressions: 88000, clicks: 1584, spend: 440, purchases: 21, purchase_value: 945,
      roas: 2.15, ctr: 1.8, cpc: 0.28, cpm: 5.0, cpp: 20.95, reach: 64000, frequency: 1.38,
      date_start: '2026-04-17', date_stop: '2026-04-24'
    }
  },
  {
    id: 'adset_005', campaign_id: 'camp_002',
    name: 'Interest: Health — Static Image', status: 'ACTIVE',
    daily_budget: 45, bid_strategy: 'LOWEST_COST_WITHOUT_CAP',
    optimization_goal: 'OFFSITE_CONVERSIONS',
    targeting: { age_min: 28, age_max: 55, interests: [{ id: '6003139266461', name: 'Health' }], geo_locations: { countries: ['IN'] } },
    created_time: '2026-04-08T10:00:00Z',
    insights: {
      impressions: 54000, clicks: 810, spend: 260, purchases: 10, purchase_value: 450,
      roas: 1.73, ctr: 1.5, cpc: 0.32, cpm: 4.81, cpp: 26.0, reach: 42000, frequency: 1.29,
      date_start: '2026-04-17', date_stop: '2026-04-24'
    }
  },
  {
    id: 'adset_006', campaign_id: 'camp_003',
    name: 'Retarget — View Content 3d', status: 'ACTIVE',
    daily_budget: 30, bid_strategy: 'LOWEST_COST_WITHOUT_CAP',
    optimization_goal: 'OFFSITE_CONVERSIONS',
    targeting: { age_min: 18, age_max: 65, geo_locations: { countries: ['IN'] } },
    created_time: '2026-04-10T10:00:00Z',
    insights: {
      impressions: 22000, clicks: 660, spend: 200, purchases: 28, purchase_value: 1400,
      roas: 7.0, ctr: 3.0, cpc: 0.30, cpm: 9.09, cpp: 7.14, reach: 8000, frequency: 2.75,
      date_start: '2026-04-17', date_stop: '2026-04-24'
    }
  },
  {
    id: 'adset_007', campaign_id: 'camp_003',
    name: 'Retarget — Add to Cart 7d', status: 'ACTIVE',
    daily_budget: 20, bid_strategy: 'LOWEST_COST_WITHOUT_CAP',
    optimization_goal: 'OFFSITE_CONVERSIONS',
    targeting: { age_min: 18, age_max: 65, geo_locations: { countries: ['IN'] } },
    created_time: '2026-04-10T10:00:00Z',
    insights: {
      impressions: 16200, clicks: 486, spend: 150, purchases: 14, purchase_value: 700,
      roas: 4.67, ctr: 3.0, cpc: 0.31, cpm: 9.26, cpp: 10.71, reach: 7000, frequency: 2.31,
      date_start: '2026-04-17', date_stop: '2026-04-24'
    }
  },
  {
    id: 'adset_008', campaign_id: 'camp_004',
    name: 'Broad — Interest Health TEST', status: 'PAUSED',
    daily_budget: 30, bid_strategy: 'LOWEST_COST_WITHOUT_CAP',
    optimization_goal: 'OFFSITE_CONVERSIONS',
    targeting: { age_min: 18, age_max: 65, geo_locations: { countries: ['IN'] } },
    created_time: '2026-04-20T10:00:00Z',
    insights: {
      impressions: 12000, clicks: 180, spend: 60, purchases: 1, purchase_value: 29,
      roas: 0.48, ctr: 1.5, cpc: 0.33, cpm: 5.0, cpp: 60, reach: 10000, frequency: 1.2,
      date_start: '2026-04-17', date_stop: '2026-04-24'
    }
  },
]

export const MOCK_SUMMARY: PerformanceSummary = {
  total_spend: 2160,
  total_revenue: 8982,
  total_roas: 4.16,
  total_purchases: 184,
  avg_cpa: 11.74,
  total_impressions: 476700,
  total_clicks: 8994,
  avg_ctr: 1.89,
  active_campaigns: 3,
  active_adsets: 7,
  winning_adsets: 5,
  losing_adsets: 1,
}

export const MOCK_CHART_DATA: ChartDataPoint[] = [
  { date: 'Apr 14', spend: 280, revenue: 980, roas: 3.5, purchases: 21 },
  { date: 'Apr 15', spend: 295, revenue: 1121, roas: 3.8, purchases: 24 },
  { date: 'Apr 16', spend: 310, revenue: 1085, roas: 3.5, purchases: 23 },
  { date: 'Apr 17', spend: 288, revenue: 1238, roas: 4.3, purchases: 26 },
  { date: 'Apr 18', spend: 302, revenue: 1298, roas: 4.3, purchases: 28 },
  { date: 'Apr 19', spend: 275, revenue: 990, roas: 3.6, purchases: 21 },
  { date: 'Apr 20', spend: 261, revenue: 940, roas: 3.6, purchases: 20 },
  { date: 'Apr 21', spend: 320, revenue: 1504, roas: 4.7, purchases: 32 },
  { date: 'Apr 22', spend: 335, revenue: 1608, roas: 4.8, purchases: 34 },
  { date: 'Apr 23', spend: 294, revenue: 1218, roas: 4.1, purchases: 26 },
]

export const DEFAULT_RULES: AutoRule[] = [
  {
    id: 'rule_001',
    name: 'Scale winners — 20% budget increase',
    type: 'SCALE',
    entity_type: 'ADSET',
    condition: { metric: 'roas', operator: 'gte', value: 2.5, time_window_days: 3, min_spend_threshold: 50 },
    action: { type: 'INCREASE_BUDGET', value: 20, unit: 'PERCENT' },
    enabled: true,
    trigger_count: 12,
    last_triggered: '2026-04-23T06:00:00Z',
    created_at: '2026-04-01T10:00:00Z',
  },
  {
    id: 'rule_002',
    name: 'Duplicate top performers (horizontal scale)',
    type: 'DUPLICATE',
    entity_type: 'ADSET',
    condition: { metric: 'roas', operator: 'gte', value: 3.5, time_window_days: 7, min_spend_threshold: 100 },
    action: { type: 'DUPLICATE' },
    enabled: true,
    trigger_count: 3,
    last_triggered: '2026-04-21T06:00:00Z',
    created_at: '2026-04-01T10:00:00Z',
  },
  {
    id: 'rule_003',
    name: 'Pause losers — zero conversions bleed',
    type: 'PAUSE',
    entity_type: 'ADSET',
    condition: { metric: 'roas', operator: 'lt', value: 1.0, time_window_days: 3, min_spend_threshold: 30 },
    action: { type: 'PAUSE' },
    enabled: true,
    trigger_count: 8,
    last_triggered: '2026-04-22T06:00:00Z',
    created_at: '2026-04-01T10:00:00Z',
  },
  {
    id: 'rule_004',
    name: 'Emergency pause — 2x CPA no conversions',
    type: 'PAUSE',
    entity_type: 'ADSET',
    condition: { metric: 'cpa', operator: 'gt', value: 50, time_window_days: 1, min_spend_threshold: 40 },
    action: { type: 'PAUSE', notification_message: 'Emergency pause triggered — CPA exceeded 2x target' },
    enabled: true,
    trigger_count: 4,
    last_triggered: '2026-04-20T12:00:00Z',
    created_at: '2026-04-01T10:00:00Z',
  },
  {
    id: 'rule_005',
    name: 'Low CTR creative pause',
    type: 'PAUSE',
    entity_type: 'AD',
    condition: { metric: 'ctr', operator: 'lt', value: 0.5, time_window_days: 2, min_spend_threshold: 30 },
    action: { type: 'PAUSE', notification_message: 'Creative CTR below 0.5% — replace with fresh hook' },
    enabled: false,
    trigger_count: 6,
    created_at: '2026-04-05T10:00:00Z',
  },
]
