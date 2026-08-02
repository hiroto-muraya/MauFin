import { createClient } from '@/utils/supabase/server'
import { NextResponse } from 'next/server'

export async function GET() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: '未ログインです' }, { status: 401 })
  }

  const [candidates, plans, records] = await Promise.all([
    supabase.from('mountain_candidates').select('*, mountains(*)'),
    supabase.from('climb_plans').select('*, mountains(name)'),
    supabase.from('climb_records').select('*, climb_record_photos(*)'),
  ])

  return NextResponse.json({
    candidates: candidates.data,
    plans: plans.data,
    records: records.data,
  })
}