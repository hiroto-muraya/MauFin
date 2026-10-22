// 登山計画一覧
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

// mountainsは多対1のため、埋め込みは1件のオブジェクトで返る(山が消されていればnull)。
// climb_plan_documentsは1対1の制約の有無で配列にもオブジェクトにもなるため、両方を受ける。
// 型生成をしていないクライアントは埋め込みを配列と推論するため、実際の形を明示する。
type PlanRow = {
  id: number
  planned_date: string
  mountains: { name: string } | null
  climb_plan_documents: { id: number }[] | { id: number } | null
}

export async function GET() {
  const supabase = await createSupabaseServerClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: '未ログインです' }, { status: 401 })
  }

  const { data, error } = await supabase
    .from('climb_plans')
    .select('id, planned_date, mountains(name), climb_plan_documents(id)')
    .eq('user_id', user.id)
    .order('planned_date', { ascending: true })
    .returns<PlanRow[]>()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  const items = (data ?? []).map((row) => {
    const doc = row.climb_plan_documents
    return {
      plan_id: row.id,
      mountain_name: row.mountains?.name ?? null,
      planned_date: row.planned_date,
      has_document: Array.isArray(doc) ? doc.length > 0 : doc !== null,
    }
  })

  return NextResponse.json({ items })
}