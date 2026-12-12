// 登山候補削除
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ candidateId: string }> }
) {
  const { candidateId } = await params
  const id = Number(candidateId)

  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: '不正な候補IDです' }, { status: 400 })
  }

  const supabase = await createSupabaseServerClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: '未ログインです' }, { status: 401 })
  }

  const { data, error } = await supabase
    .from('mountain_candidates')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)
    .select('id')
    .maybeSingle()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  if (!data) {
    return NextResponse.json({ error: '登山候補が見つかりません' }, { status: 404 })
  }

  return new NextResponse(null, { status: 204 })
}