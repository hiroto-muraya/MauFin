-- 招待コードによる新規登録の制限(Supabase の SQL Editor で実行する)
-- 何度実行しても同じ結果になる(実行済みの環境でも、全体をそのまま貼って実行できる)。
--
-- 流れ:
--   1. このSQLを実行する(テーブルとフック関数を作る)
--   2. Dashboard > Authentication > Hooks > Before User Created を有効にし、
--      Postgres function として public.hook_require_invite_code を選ぶ
--   3. Authentication > Sign In / Providers で「Allow new users to sign up」をオンにする
--   ※ 必ず 2 のあとに 3 を行う(逆だと、コード検査なしで誰でも登録できる時間ができる)
--
-- コードの追加・無効化:
--   追加:   insert into public.invite_codes (code) values ('NEWCODE');
--   無効化: delete from public.invite_codes where code = 'TOZANBU';

-- 招待コードの一覧。コードは大文字・前後の空白なしで保存する。
-- 検査では大文字・小文字を区別する(入力が小文字なら一致しない)。
create table if not exists public.invite_codes (
  code       text primary key,
  created_at timestamptz not null default now(),
  constraint invite_codes_code_normalized
    check (code <> '' and code = upper(btrim(code)))
);

-- RLSを有効にしてポリシーを作らない = anon / authenticated からは読み書きできない。
alter table public.invite_codes enable row level security;
revoke all on public.invite_codes from anon, authenticated;

insert into public.invite_codes (code) values ('TOZANBU')
on conflict (code) do nothing;

-- Before User Created フック。
-- signUp の options.data.invite_code(= user_metadata.invite_code)が一覧にあれば許可し、
-- なければ登録を断る。大文字・小文字は区別する(TOZANBU は通り、tozanbu は断る)。
-- 入力の前後の空白だけは取り除いて比べる。複数回・複数人が同じコードを使える(回数や期限の制限なし)。
-- 画面側は message に含まれる invalid_invite_code を目印に、招待コード欄のエラーへ変換する。
create or replace function public.hook_require_invite_code(event jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  input_code text;
begin
  input_code := btrim(coalesce(event -> 'user' -> 'user_metadata' ->> 'invite_code', ''));

  if input_code <> ''
     and exists (select 1 from public.invite_codes where code = input_code) then
    return '{}'::jsonb;
  end if;

  return jsonb_build_object(
    'error', jsonb_build_object(
      'http_code', 422,
      'message', 'invalid_invite_code'
    )
  );
end;
$$;

-- フックを実行するのは Supabase Auth(supabase_auth_admin)だけにする。
grant execute on function public.hook_require_invite_code to supabase_auth_admin;
revoke execute on function public.hook_require_invite_code from authenticated, anon, public;
