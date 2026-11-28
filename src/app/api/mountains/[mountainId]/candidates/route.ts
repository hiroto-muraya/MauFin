// 登山候補追加
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const DUPLICATE_MESSAGE = "この山はすでに登山候補に追加されています";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ mountainId: string }> },
) {
  const { mountainId } = await params;
  const id = Number(mountainId);

  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: "不正な山IDです" }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "未ログインです" }, { status: 401 });
  }

  // 対象の山が存在するか確認
  const { data: mountain, error: mountainError } = await supabase
    .from("mountains")
    .select("id")
    .eq("id", id)
    .maybeSingle();

  if (mountainError) {
    return NextResponse.json({ error: mountainError.message }, { status: 500 });
  }
  if (!mountain) {
    return NextResponse.json({ error: "山が見つかりません" }, { status: 404 });
  }

  // 同じ山がすでに自分の候補にあるか確認
  const { data: existing, error: existingError } = await supabase
    .from("mountain_candidates")
    .select("id")
    .eq("user_id", user.id)
    .eq("mountain_id", id)
    .limit(1)
    .maybeSingle();

  if (existingError) {
    return NextResponse.json({ error: existingError.message }, { status: 500 });
  }
  if (existing) {
    return NextResponse.json({ error: DUPLICATE_MESSAGE }, { status: 409 });
  }

  const { data, error } = await supabase
    .from("mountain_candidates")
    .insert({ user_id: user.id, mountain_id: id })
    .select()
    .single();

  if (error) {
    // UNIQUE制約がある場合、同時に追加されたときはここで重複になる
    if (error.code === "23505") {
      return NextResponse.json({ error: DUPLICATE_MESSAGE }, { status: 409 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
