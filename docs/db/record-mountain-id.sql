-- 登山記録に、選んだ山(mountains)を紐づける。
-- 登山記録マップは、この山の region(都道府県)から地方を決めて地図に置く。
-- Supabase の SQL Editor で実行する。何度流しても同じ結果になる。

-- 1) 列を追加する。既存の記録は空のままで、今のアプリも壊れない。
--    山を削除しても記録は残す(mountain_id だけ空になる。山名は mountain_name に残る)。
alter table public.climb_records
  add column if not exists mountain_id bigint
  references public.mountains(id) on delete set null;

create index if not exists climb_records_mountain_id_idx
  on public.climb_records(mountain_id);

-- 2) 既存の記録を、山名が完全に一致する山へ紐づける前の確認。
--    同じ名前の山が複数あると、どれか決められない。結果が空なら、そのまま3)へ進める。
select r.id, r.mountain_name, count(m.id) as candidates
from public.climb_records r
join public.mountains m on m.name = r.mountain_name
where r.mountain_id is null
group by r.id, r.mountain_name
having count(m.id) > 1;

-- 3) 山名が1件だけに一致する記録を紐づける。
--    一致しない記録(「大山」と「大山(神奈川)」など)は空のまま。マップには出ず、
--    マイページの登山記録に残る。
update public.climb_records r
set mountain_id = m.id
from public.mountains m
where r.mountain_id is null
  and r.mountain_name = m.name
  and (select count(*) from public.mountains x where x.name = r.mountain_name) = 1;

-- 4) 紐づけの結果を見る。mountain_id が空の記録は、必要なら手で直す。
select id, mountain_name, mountain_id from public.climb_records order by id;
