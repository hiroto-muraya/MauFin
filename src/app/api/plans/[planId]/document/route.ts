import { createSupabaseServerClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

function isValidHalfHourTime(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const match = value.match(/^([01]\d|2[0-3]):([0-5]\d)$/)
  if (!match) return false
  const minute = Number(match[2])
  return minute === 0 || minute === 30
}

async function getOwnedPlan(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  planId: number,
  userId: string
) {
  return supabase
    .from('climb_plans')
    .select('*, mountains(name)')
    .eq('id', planId)
    .eq('user_id', userId)
    .maybeSingle()
}

// 更新を受け付ける列。これ以外(id・climb_plan_id・pdf_url・created_at など)は更新させない
const UPDATABLE_COLUMNS = [
  'climber_name',
  'contact_phone',
  'emergency_contact',
  'planned_date',
  'route_text',
  'accommodation_flag',
  'accommodation_place',
  'members',
  'summit_time',
  'descent_time',
  'gear_text',
] as const

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

// 共通バリデーション(作成・更新どちらでも使う)
function validateDocumentInput(body: {
  climber_name?: string
  contact_phone?: string
  emergency_contact?: string
  accommodation_flag?: boolean
  accommodation_place?: string
  summit_time?: string
  descent_time?: string
}) {
  if (!body.climber_name || !body.contact_phone || !body.emergency_contact) {
    return '登山者の氏名・連絡先・緊急連絡先は必須です'
  }
  if (body.accommodation_flag && !body.accommodation_place) {
    return '宿泊する場合は宿泊場所を入力してください'
  }
  if (body.summit_time && !isValidHalfHourTime(body.summit_time)) {
    return '登頂予定時刻は30分刻みで指定してください'
  }
  if (body.descent_time && !isValidHalfHourTime(body.descent_time)) {
    return '下山予定時刻は30分刻みで指定してください'
  }
  return null
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ planId: string }> }
) {
  const { planId } = await params
  const id = Number(planId)
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: '不正な計画IDです' }, { status: 400 })
  }

  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: '未ログインです' }, { status: 401 })
  }

  const { data: plan, error: planError } = await getOwnedPlan(supabase, id, user.id)
  if (planError) {
    return NextResponse.json({ error: planError.message }, { status: 500 })
  }
  if (!plan) {
    return NextResponse.json({ error: '登山計画が見つかりません' }, { status: 404 })
  }

  // すでに計画書が存在するかチェック(1対1制約のため)
  const { data: existing, error: existingError } = await supabase
    .from('climb_plan_documents')
    .select('id')
    .eq('climb_plan_id', id)
    .maybeSingle()
  if (existingError) {
    return NextResponse.json({ error: existingError.message }, { status: 500 })
  }
  if (existing) {
    return NextResponse.json(
      { error: 'この計画の計画書はすでに作成されています。更新はPUTを使用してください' },
      { status: 409 }
    )
  }

  let body: {
    climber_name?: string
    contact_phone?: string
    emergency_contact?: string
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

  if (!isPlainObject(body)) {
    return NextResponse.json({ error: 'リクエストの形式が不正です' }, { status: 400 })
  }

  const validationError = validateDocumentInput(body)
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 })
  }

  // 登山計画画面からの内容を引き継ぐ(未指定なら計画のデータをそのまま使う)
  const { data, error } = await supabase
    .from('climb_plan_documents')
    .insert({
      climb_plan_id: id,
      mountain_name: (plan.mountains as { name: string } | null)?.name ?? null,
      planned_date: body.planned_date ?? plan.planned_date,
      route_text: body.route_text ?? plan.route_text,
      accommodation_flag: body.accommodation_flag ?? plan.accommodation_flag,
      accommodation_place: body.accommodation_place ?? plan.accommodation_place,
      members: body.members ?? plan.members,
      summit_time: body.summit_time ?? plan.summit_time,
      descent_time: body.descent_time ?? plan.descent_time,
      gear_text: body.gear_text ?? plan.gear_text,
      climber_name: body.climber_name,
      contact_phone: body.contact_phone,
      emergency_contact: body.emergency_contact,
    })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data, { status: 201 })
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ planId: string }> }
) {
  const { planId } = await params
  const id = Number(planId)
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: '不正な計画IDです' }, { status: 400 })
  }

  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: '未ログインです' }, { status: 401 })
  }

  const { data: plan, error: planError } = await getOwnedPlan(supabase, id, user.id)
  if (planError) {
    return NextResponse.json({ error: planError.message }, { status: 500 })
  }
  if (!plan) {
    return NextResponse.json({ error: '登山計画が見つかりません' }, { status: 404 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'リクエストの形式が不正です' }, { status: 400 })
  }
  if (!isPlainObject(body)) {
    return NextResponse.json({ error: 'リクエストの形式が不正です' }, { status: 400 })
  }

  const validationError = validateDocumentInput(body as never)
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 })
  }

  // 許可した列だけを更新する(リクエストの中身をそのままDBへ渡さない)
  const changes = Object.fromEntries(
    UPDATABLE_COLUMNS.filter((column) => column in body).map((column) => [column, body[column]])
  )

  const { data, error } = await supabase
    .from('climb_plan_documents')
    .update(changes)
    .eq('climb_plan_id', id)
    .select()
    .maybeSingle()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  if (!data) {
    return NextResponse.json({ error: '計画書が見つかりません。先に作成してください' }, { status: 404 })
  }

  return NextResponse.json(data)
}