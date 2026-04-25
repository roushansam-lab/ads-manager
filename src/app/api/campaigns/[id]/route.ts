import { NextRequest, NextResponse } from 'next/server'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json()
  const isDemoMode = !process.env.META_ACCESS_TOKEN || process.env.META_ACCESS_TOKEN === 'your_long_lived_access_token_here'
  if (isDemoMode) {
    return NextResponse.json({ data: { success: true }, demo: true })
  }
  try {
    const { metaAPI } = await import('@/lib/meta-api/client')
    if (body.status) await metaAPI.updateCampaignStatus(params.id, body.status)
    if (body.daily_budget) await metaAPI.updateCampaignBudget(params.id, body.daily_budget)
    return NextResponse.json({ data: { success: true } })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const isDemoMode = !process.env.META_ACCESS_TOKEN || process.env.META_ACCESS_TOKEN === 'your_long_lived_access_token_here'
  if (isDemoMode) return NextResponse.json({ data: { success: true }, demo: true })
  try {
    const { metaAPI } = await import('@/lib/meta-api/client')
    await metaAPI.deleteCampaign(params.id)
    return NextResponse.json({ data: { success: true } })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
