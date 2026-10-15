// 登山計画一覧
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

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