'use client'
import Topbar from '@/components/dashboard/Topbar'
import CampaignsTable from '@/components/campaigns/CampaignsTable'
import { useAppStore } from '@/lib/store/app-store'
import { useCallback } from 'react'

export default function CampaignsPage() {
  const { datePreset, setCampaigns, setLoading, setLastRefresh, addToast } = useAppStore()

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/campaigns?date_preset=${datePreset}`).then(r => r.json())
      if (res.data) setCampaigns(res.data)
      setLastRefresh(new Date())
      addToast({ type: 'success', title: 'Campaigns refreshed' })
    } catch {
      addToast({ type: 'error', title: 'Failed to refresh' })
    } finally {
      setLoading(false)
    }
  }, [datePreset, setCampaigns, setLoading, setLastRefresh, addToast])

  return (
    <>
      <Topbar title="Campaigns" onRefresh={refresh} />
      <CampaignsTable />
    </>
  )
}
