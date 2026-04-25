'use client'
import Topbar from '@/components/dashboard/Topbar'
import DashboardOverview from '@/components/dashboard/DashboardOverview'
import { useAppStore } from '@/lib/store/app-store'
import { useCallback } from 'react'

export default function HomePage() {
  const { datePreset, setSummary, setChartData, setCampaigns, setAdsets, setLoading, setLastRefresh, addToast } = useAppStore()

  const refresh = useCallback(async () => {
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
      addToast({ type: 'success', title: 'Data refreshed' })
    } catch {
      addToast({ type: 'error', title: 'Refresh failed' })
    } finally {
      setLoading(false)
    }
  }, [datePreset, setSummary, setChartData, setCampaigns, setAdsets, setLoading, setLastRefresh, addToast])

  return (
    <>
      <Topbar title="Dashboard" onRefresh={refresh} />
      <DashboardOverview />
    </>
  )
}
