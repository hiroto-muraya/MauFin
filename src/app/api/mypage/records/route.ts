// 登山記録一覧
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET() {
  const supabase = await createSupabaseServerClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: '未ログインです' }, { status: 401 })
  }

  const { data, error } = await supabase
    .from('climb_records')
    .select('id, mountain_name, climbed_date, weather, climb_record_photos(id, image_url)')
    .eq('user_id', user.id)
    .order('climbed_date', { ascending: false })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  const items = (data ?? []).map((row) => {
    // 最初にアップロードされた写真(idが最小)をサムネイルにする
    const photos = [...(row.climb_record_photos ?? [])].sort((a, b) => a.id - b.id)
    return {
      record_id: row.id,
      mountain_name: row.mountain_name,
      climbed_date: row.climbed_date,
      weather: row.weather,
      thumbnail_photo_url: photos[0]?.image_url ?? null,
    }
  })

  return NextResponse.json({ items })
}