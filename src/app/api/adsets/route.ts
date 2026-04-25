import { NextRequest, NextResponse } from 'next/server'
import { MOCK_ADSETS } from '@/lib/meta-api/mock-data'

export async function GET(req: NextRequest) {
  const datePreset = (req.nextUrl.searchParams.get('date_preset') || 'last_7d') as any
  const campaignId = req.nextUrl.searchParams.get('campaign_id') || undefined
  const isDemoMode = !process.env.META_ACCESS_TOKEN || process.env.META_ACCESS_TOKEN === 'your_long_lived_access_token_here'
  if (isDemoMode) {
    const filtered = campaignId ? MOCK_ADSETS.filter(a => a.campaign_id === campaignId) : MOCK_ADSETS
    return NextResponse.json({ data: filtered, demo: true })
  }
  try {
    const { metaAPI } = await import('@/lib/meta-api/client')
    const adsets = await metaAPI.getAdSets(campaignId, datePreset)
    return NextResponse.json({ data: adsets })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const isDemoMode = !process.env.META_ACCESS_TOKEN || process.env.META_ACCESS_TOKEN === 'your_long_lived_access_token_here'
  if (isDemoMode) return NextResponse.json({ data: { id: `demo_adset_${Date.now()}` }, demo: true })
  try {
    const { metaAPI } = await import('@/lib/meta-api/client')
    const result = await metaAPI.createAdSet(body)
    return NextResponse.json({ data: result })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
