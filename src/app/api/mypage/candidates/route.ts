// 登山候補一覧
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

// mountainsは多対1のため、埋め込みは1件のオブジェクトで返る(山が消されていればnull)。
// 型生成をしていないクライアントは埋め込みを配列と推論するため、実際の形を明示する。
type CandidateRow = {
  id: number
  mountain_id: number
  created_at: string
  mountains: { name: string; difficulty: string | null } | null
}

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
    .returns<CandidateRow[]>()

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