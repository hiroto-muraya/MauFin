import { PHOTO_MAX_COUNT, PHOTO_MAX_TOTAL_BYTES, photoExtension, totalPhotoBytes } from '@/config/records'
import { parseSerialId } from '@/lib/id'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

const WEATHER_OPTIONS = ['晴れ', '曇り', '雨', '雪']
const BUCKET = 'climb-record-photos'

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: '未ログインです' }, { status: 401 })
  }

  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return NextResponse.json({ error: 'リクエストの形式が不正です' }, { status: 400 })
  }

  const mountainIdRaw = formData.get('mountain_id')
  const climbedDate = formData.get('climbed_date') as string | null
  const weather = formData.get('weather') as string | null
  const comment = formData.get('comment') as string | null
  const photos = formData.getAll('photos').filter(
    (f): f is File => f instanceof File && f.size > 0
  )

  // 山はmountainsから選ばせる。地方はこの山のregionから決まるため必須にする
  const mountainId = typeof mountainIdRaw === 'string' ? parseSerialId(mountainIdRaw) : null
  if (mountainId === null) {
    return NextResponse.json({ error: '登った山を選択してください' }, { status: 400 })
  }
  if (!climbedDate) {
    return NextResponse.json({ error: '登山日は必須です' }, { status: 400 })
  }
  if (!weather || !WEATHER_OPTIONS.includes(weather)) {
    return NextResponse.json({ error: '天候は晴れ・曇り・雨・雪のいずれかを指定してください' }, { status: 400 })
  }
  if (photos.length === 0) {
    return NextResponse.json({ error: '写真を1枚以上アップロードしてください' }, { status: 400 })
  }

  // 写真の枚数・種類・サイズをサーバー側でも確認する(画面側の絞り込みは回避できるため)
  if (photos.length > PHOTO_MAX_COUNT) {
    return NextResponse.json({ error: `写真は${PHOTO_MAX_COUNT}枚までアップロードできます` }, { status: 400 })
  }
  if (photos.some((file) => photoExtension(file.type) === null)) {
    return NextResponse.json({ error: '写真はJPEG・PNG・WebP・GIF・HEIC形式の画像を選択してください' }, { status: 400 })
  }
  if (totalPhotoBytes(photos) > PHOTO_MAX_TOTAL_BYTES) {
    return NextResponse.json({ error: `写真の合計サイズは${PHOTO_MAX_TOTAL_BYTES / 1024 / 1024}MB以下にしてください` }, { status: 400 })
  }

  // 山の存在を確かめ、記録には登録時点の山名を残す(アップロードの前に弾いて、無駄な写真を残さない)
  const { data: mountain, error: mountainError } = await supabase
    .from('mountains')
    .select('id, name')
    .eq('id', mountainId)
    .maybeSingle()

  if (mountainError) {
    return NextResponse.json({ error: mountainError.message }, { status: 500 })
  }
  if (!mountain) {
    return NextResponse.json({ error: '選択した山が見つかりません' }, { status: 404 })
  }

  // 写真をSupabase Storageにアップロード
  const uploadedUrls: string[] = []
  for (const file of photos) {
    const ext = photoExtension(file.type) ?? 'jpg'
    const path = `${user.id}/${crypto.randomUUID()}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(path, file, { contentType: file.type })

    if (uploadError) {
      return NextResponse.json({ error: `写真のアップロードに失敗しました: ${uploadError.message}` }, { status: 500 })
    }

    const { data: urlData } = supabase.storage.from(BUCKET).getPublicUrl(path)
    uploadedUrls.push(urlData.publicUrl)
  }

  // 登山記録を登録
  const { data: record, error: recordError } = await supabase
    .from('climb_records')
    .insert({
      user_id: user.id,
      mountain_id: mountain.id,
      mountain_name: mountain.name,
      climbed_date: climbedDate,
      weather,
      comment: comment || null,
    })
    .select()
    .single()

  if (recordError) {
    return NextResponse.json({ error: recordError.message }, { status: 500 })
  }

  // 写真URLをclimb_record_photosに登録
  const photoRows = uploadedUrls.map((url) => ({
    climb_record_id: record.id,
    image_url: url,
  }))

  const { data: photoData, error: photoError } = await supabase
    .from('climb_record_photos')
    .insert(photoRows)
    .select()

  if (photoError) {
    return NextResponse.json({ error: photoError.message }, { status: 500 })
  }

  return NextResponse.json({ ...record, photos: photoData }, { status: 201 })
}