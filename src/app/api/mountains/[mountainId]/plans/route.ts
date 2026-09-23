import { createSupabaseServerClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

// HH:MM形式かつ30分刻みかをチェック
function isValidHalfHourTime(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const match = value.match(/^([01]\d|2[0-3]):([0-5]\d)$/)
  if (!match) return false
  const minute = Number(match[2])
  return minute === 0 || minute === 30
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ mountainId: string }> }
) {
  const { mountainId } = await params
  const id = Number(mountainId)

  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: '不正な山IDです' }, { status: 400 })
  }

  const supabase = await createSupabaseServerClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: '未ログインです' }, { status: 401 })
  }

  // 対象の山が存在するか確認
  const { data: mountain, error: mountainError } = await supabase
    .from('mountains')
    .select('id')
    .eq('id', id)
    .maybeSingle()

  if (mountainError) {
    return NextResponse.json({ error: mountainError.message }, { status: 500 })
  }
  if (!mountain) {
    return NextResponse.json({ error: '山が見つかりません' }, { status: 404 })
  }

  let body: {
    planned_date?: string
    route_text?: string
    accommodation_flag?: boolean
    accommodation_place?: string
    members?: string
    summit_time?: string
    descent_time?: string
    gear_text?: string
  }

  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'リクエストの形式が不正です' }, { status: 400 })
  }

  const {
    planned_date,
    route_text,
    accommodation_flag = false,
    accommodation_place,
    members,
    summit_time,
    descent_time,
    gear_text,
  } = body

  // 登山日時: 必須・過去日不可
  if (!planned_date) {
    return NextResponse.json({ error: '登山日時は必須です' }, { status: 400 })
  }
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const plannedDateObj = new Date(planned_date)
  if (Number.isNaN(plannedDateObj.getTime()) || plannedDateObj < today) {
    return NextResponse.json({ error: '登山日時は本日以降の日付を指定してください' }, { status: 400 })
  }

  // 宿泊するを選んだ場合、場所が必須
  if (accommodation_flag && !accommodation_place) {
    return NextResponse.json({ error: '宿泊する場合は宿泊場所を入力してください' }, { status: 400 })
  }

  // 時刻は30分刻みチェック(未入力の場合はスキップ)
  if (summit_time !== undefined && summit_time !== null && summit_time !== '' && !isValidHalfHourTime(summit_time)) {
    return NextResponse.json({ error: '登頂予定時刻は30分刻みで指定してください' }, { status: 400 })
  }
  if (descent_time !== undefined && descent_time !== null && descent_time !== '' && !isValidHalfHourTime(descent_time)) {
    return NextResponse.json({ error: '下山予定時刻は30分刻みで指定してください' }, { status: 400 })
  }

  const { data, error } = await supabase
    .from('climb_plans')
    .insert({
      user_id: user.id,
      mountain_id: id,
      planned_date,
      route_text: route_text || '未定',
      accommodation_flag,
      accommodation_place: accommodation_flag ? accommodation_place : null,
      members: members || null,
      summit_time: summit_time || null,
      descent_time: descent_time || null,
      gear_text: gear_text || null,
    })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data, { status: 201 })
}