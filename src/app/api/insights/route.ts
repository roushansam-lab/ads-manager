import { NextRequest, NextResponse } from 'next/server'
import { MOCK_CHART_DATA } from '@/lib/meta-api/mock-data'

export async function GET(req: NextRequest) {
  const datePreset = (req.nextUrl.searchParams.get('date_preset') || 'last_30d') as any
  const isDemoMode = !process.env.META_ACCESS_TOKEN || process.env.META_ACCESS_TOKEN === 'your_long_lived_access_token_here'
  if (isDemoMode) return NextResponse.json({ data: MOCK_CHART_DATA, demo: true })
  try {
    const { metaAPI } = await import('@/lib/meta-api/client')
    const data = await metaAPI.getInsightsTimeSeries(datePreset)
    return NextResponse.json({ data })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
