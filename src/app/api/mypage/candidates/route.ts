// 登山候補一覧
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET() {
  const supabase = await createSupabaseServerClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: '未ログインです' }, { status: 401 })
  }

  const { data, error } = await supabase
    .from('mountain_candidates')
    .select('id, mountain_id, created_at, mountains(name, difficulty)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  const items = (data ?? []).map((row) => ({
    candidate_id: row.id,
    mountain_id: row.mountain_id,
    mountain_name: row.mountains?.name ?? null,
    difficulty: row.mountains?.difficulty ?? null,
    created_at: row.created_at,
  }))

  return NextResponse.json({ items })
}