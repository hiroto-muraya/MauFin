import { createSupabaseServerClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

const ELEVATION_RANGES: Record<string, { min?: number; max?: number }> = {
  under1000: { max: 999 },
  '1000to2000': { min: 1000, max: 2000 },
  over2000: { min: 2001 },
}

const DIFFICULTY_ORDER: Record<string, number> = {
  初級: 1,
  中級: 2,
  上級: 3,
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)

  const region = searchParams.get('region')
  const difficulty = searchParams.get('difficulty')
  const elevation = searchParams.get('elevation')
  const dayTrip = searchParams.get('day_trip')
  const sort = searchParams.get('sort') ?? 'name'

  const supabase = await createSupabaseServerClient()
  let query = supabase.from('mountains').select('*')

  if (region) query = query.eq('region', region)
  if (difficulty) query = query.eq('difficulty', difficulty)
  if (elevation && ELEVATION_RANGES[elevation]) {
    const { min, max } = ELEVATION_RANGES[elevation]
    if (min !== undefined) query = query.gte('elevation_m', min)
    if (max !== undefined) query = query.lte('elevation_m', max)
  }
  if (dayTrip === 'true' || dayTrip === 'false') {
    query = query.eq('day_trip_flag', dayTrip === 'true')
  }

  const { data, error } = await query

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  const mountains = data ?? []

  const sorted = [...mountains].sort((a, b) => {
    if (sort === 'elevation') return a.elevation_m - b.elevation_m
    if (sort === 'difficulty') return DIFFICULTY_ORDER[a.difficulty] - DIFFICULTY_ORDER[b.difficulty]
    return a.name.localeCompare(b.name, 'ja')
  })

  return NextResponse.json({ mountains: sorted, count: sorted.length })
}