import { create } from 'zustand'
import type { MetaCampaign, MetaAdSet, PerformanceSummary, AutoRule, ChartDataPoint, DatePreset, Toast } from '@/types/meta'

interface AppState {
  // Data
  campaigns: MetaCampaign[]
  adsets: MetaAdSet[]
  summary: PerformanceSummary | null
  chartData: ChartDataPoint[]
  rules: AutoRule[]
  
  // UI
  datePreset: DatePreset
  isLoading: boolean
  isSidebarOpen: boolean
  toasts: Toast[]
  lastRefresh: Date | null
  isDemoMode: boolean

  // Actions
  setCampaigns: (c: MetaCampaign[]) => void
  setAdsets: (a: MetaAdSet[]) => void
  setSummary: (s: PerformanceSummary) => void
  setChartData: (d: ChartDataPoint[]) => void
  setRules: (r: AutoRule[]) => void
  setDatePreset: (d: DatePreset) => void
  setLoading: (v: boolean) => void
  toggleSidebar: () => void
  addToast: (t: Omit<Toast, 'id'>) => void
  removeToast: (id: string) => void
  setLastRefresh: (d: Date) => void
  toggleDemoMode: () => void
  updateCampaignStatus: (id: string, status: MetaCampaign['status']) => void
  updateAdSetStatus: (id: string, status: MetaAdSet['status']) => void
  updateAdSetBudget: (id: string, budget: number) => void
  toggleRule: (id: string) => void
  addRule: (rule: AutoRule) => void
  deleteRule: (id: string) => void
}

export const useAppStore = create<AppState>((set) => ({
  campaigns: [],
  adsets: [],
  summary: null,
  chartData: [],
  rules: [],
  datePreset: 'last_7d',
  isLoading: false,
  isSidebarOpen: true,
  toasts: [],
  lastRefresh: null,
  isDemoMode: true,

  setCampaigns: (campaigns) => set({ campaigns }),
  setAdsets: (adsets) => set({ adsets }),
  setSummary: (summary) => set({ summary }),
  setChartData: (chartData) => set({ chartData }),
  setRules: (rules) => set({ rules }),
  setDatePreset: (datePreset) => set({ datePreset }),
  setLoading: (isLoading) => set({ isLoading }),
  toggleSidebar: () => set((s) => ({ isSidebarOpen: !s.isSidebarOpen })),
  setLastRefresh: (lastRefresh) => set({ lastRefresh }),
  toggleDemoMode: () => set((s) => ({ isDemoMode: !s.isDemoMode })),

  addToast: (toast) => set((s) => ({
    toasts: [...s.toasts, { ...toast, id: Math.random().toString(36).slice(2) }]
  })),
  removeToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  updateCampaignStatus: (id, status) => set((s) => ({
    campaigns: s.campaigns.map((c) => c.id === id ? { ...c, status } : c)
  })),
  updateAdSetStatus: (id, status) => set((s) => ({
    adsets: s.adsets.map((a) => a.id === id ? { ...a, status } : a)
  })),
  updateAdSetBudget: (id, budget) => set((s) => ({
    adsets: s.adsets.map((a) => a.id === id ? { ...a, daily_budget: budget } : a)
  })),
  toggleRule: (id) => set((s) => ({
    rules: s.rules.map((r) => r.id === id ? { ...r, enabled: !r.enabled } : r)
  })),
  addRule: (rule) => set((s) => ({ rules: [...s.rules, rule] })),
  deleteRule: (id) => set((s) => ({ rules: s.rules.filter((r) => r.id !== id) })),
}))
