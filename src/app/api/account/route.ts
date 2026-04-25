import { NextResponse } from 'next/server'
import { MOCK_SUMMARY } from '@/lib/meta-api/mock-data'

export async function GET() {
  const isDemoMode = process.env.META_ACCESS_TOKEN === 'your_long_lived_access_token_here' || !process.env.META_ACCESS_TOKEN
  if (isDemoMode) {
    return NextResponse.json({ data: MOCK_SUMMARY, demo: true })
  }
  try {
    const { metaAPI } = await import('@/lib/meta-api/client')
    const summary = await metaAPI.getPerformanceSummary()
    return NextResponse.json({ data: summary })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
