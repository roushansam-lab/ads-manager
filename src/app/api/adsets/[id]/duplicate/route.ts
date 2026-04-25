import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json()
  const isDemoMode = !process.env.META_ACCESS_TOKEN || process.env.META_ACCESS_TOKEN === 'your_long_lived_access_token_here'
  if (isDemoMode) return NextResponse.json({ data: { id: `demo_dup_${Date.now()}` }, demo: true })
  try {
    const { metaAPI } = await import('@/lib/meta-api/client')
    const result = await metaAPI.duplicateAdSet(params.id, body.name || 'Copy', body.budget)
    return NextResponse.json({ data: result })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
