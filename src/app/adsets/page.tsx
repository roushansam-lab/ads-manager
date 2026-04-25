'use client'
import Topbar from '@/components/dashboard/Topbar'
import AdSetsManager from '@/components/adsets/AdSetsManager'
import { useAppStore } from '@/lib/store/app-store'
import { useCallback } from 'react'

export default function AdSetsPage() {
  const { datePreset, setAdsets, setLoading, setLastRefresh, addToast } = useAppStore()

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/adsets?date_preset=${datePreset}`).then(r => r.json())
      if (res.data) setAdsets(res.data)
      setLastRefresh(new Date())
      addToast({ type: 'success', title: 'Ad sets refreshed' })
    } catch {
      addToast({ type: 'error', title: 'Failed to refresh' })
    } finally {
      setLoading(false)
    }
  }, [datePreset, setAdsets, setLoading, setLastRefresh, addToast])

  return (
    <>
      <Topbar title="Ad Sets" onRefresh={refresh} />
      <AdSetsManager />
    </>
  )
}
