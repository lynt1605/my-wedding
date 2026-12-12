-- Hệ thống chia sẻ khoảnh khắc: bảng, phân quyền, lưu ảnh, realtime.
-- Chạy file này một lần trong Supabase > SQL Editor.

-- 1. Người được quyền duyệt (cô dâu, chú rể, MC). Thêm email ở cuối file.
create table if not exists public.admins (
  email text primary key
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins a where lower(a.email) = lower(auth.jwt() ->> 'email'));
$$;

-- 2. Cài đặt chung (chỉ có 1 dòng).
create table if not exists public.settings (
  id int primary key default 1 check (id = 1),
  auto_approve boolean not null default false,
  paused boolean not null default false,
  show_welcome boolean not null default false,
  play_next uuid,
  play_next_at timestamptz,
  skip_counter int not null default 0,
  updated_at timestamptz not null default now()
);
insert into public.settings (id) values (1) on conflict do nothing;

-- 3. Từ ngữ nhạy cảm: lời chúc chứa từ này sẽ bị gắn cờ "Cần xem kỹ".
create table if not exists public.banned_words (
  word text primary key
);
insert into public.banned_words (word) values
  ('đm'), ('dm'), ('vcl'), ('vl'), ('địt'), ('dit me'), ('đéo'), ('deo'), ('lồn'), ('cặc'), ('buồi'),
  ('đụ'), ('du ma'), ('đĩ'), ('chó má'), ('ngu'), ('óc chó'), ('cút'), ('***')
on conflict do nothing;

-- 4. Khoảnh khắc khách gửi.
create table if not exists public.moments (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  guest_name text not null check (char_length(guest_name) between 1 and 60),
  relation text check (char_length(relation) <= 30),
  wish text not null default '' check (char_length(wish) <= 150),
  photo_paths text[] not null check (cardinality(photo_paths) between 1 and 10),
  show_on_screen boolean not null default true,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  flagged boolean not null default false,
  approved_at timestamptz
);
create index if not exists moments_status_idx on public.moments (status, approved_at);

-- Khách không tự đặt trạng thái được: trigger luôn quyết định.
create or replace function public.moments_before_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  txt text := lower(coalesce(new.wish, '') || ' ' || coalesce(new.guest_name, ''));
  auto boolean;
begin
  new.status := 'pending';
  new.approved_at := null;
  new.created_at := now();
  new.flagged := exists (
    select 1 from public.banned_words b
    where txt ~* ('(^|[^[:alnum:]])' || regexp_replace(b.word, '([.*+?^${}()|\[\]\\])', '\\\1', 'g') || '($|[^[:alnum:]])')
  );
  select s.auto_approve into auto from public.settings s where s.id = 1;
  if coalesce(auto, false) and not new.flagged and new.show_on_screen then
    new.status := 'approved';
    new.approved_at := now();
  end if;
  return new;
end;
$$;

drop trigger if exists moments_before_insert on public.moments;
create trigger moments_before_insert
  before insert on public.moments
  for each row execute function public.moments_before_insert();

create or replace function public.moments_before_update()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'approved' and old.status is distinct from 'approved' then
    new.approved_at := now();
  end if;
  return new;
end;
$$;

drop trigger if exists moments_before_update on public.moments;
create trigger moments_before_update
  before update on public.moments
  for each row execute function public.moments_before_update();

-- 5. Phân quyền (RLS).
alter table public.admins enable row level security;
alter table public.settings enable row level security;
alter table public.banned_words enable row level security;
alter table public.moments enable row level security;

drop policy if exists "admins read self" on public.admins;
create policy "admins read self" on public.admins for select to authenticated using (public.is_admin());

drop policy if exists "settings public read" on public.settings;
create policy "settings public read" on public.settings for select to anon, authenticated using (true);
drop policy if exists "settings admin write" on public.settings;
create policy "settings admin write" on public.settings for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "words admin all" on public.banned_words;
create policy "words admin all" on public.banned_words for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "moments guest insert" on public.moments;
create policy "moments guest insert" on public.moments for insert to anon, authenticated with check (true);
drop policy if exists "moments public read approved" on public.moments;
create policy "moments public read approved" on public.moments for select to anon, authenticated
  using (status = 'approved' and show_on_screen);
drop policy if exists "moments admin read" on public.moments;
create policy "moments admin read" on public.moments for select to authenticated using (public.is_admin());
drop policy if exists "moments admin update" on public.moments;
create policy "moments admin update" on public.moments for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "moments admin delete" on public.moments;
create policy "moments admin delete" on public.moments for delete to authenticated using (public.is_admin());

-- 6. Kho ảnh: ai cũng xem được, khách chỉ được tải ảnh lên (tối đa 10 MB, chỉ ảnh).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('moments', 'moments', true, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = 10485760,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "moments bucket guest upload" on storage.objects;
create policy "moments bucket guest upload" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'moments');
drop policy if exists "moments bucket admin delete" on storage.objects;
create policy "moments bucket admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'moments' and public.is_admin());

-- 7. Realtime để màn LED và trang duyệt cập nhật ngay.
do $$
begin
  begin
    alter publication supabase_realtime add table public.moments;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.settings;
  exception when duplicate_object then null;
  end;
end $$;

-- 8. THÊM EMAIL NGƯỜI DUYỆT Ở ĐÂY (sửa rồi chạy lại dòng này):
-- insert into public.admins (email) values ('email-cua-ban@gmail.com') on conflict do nothing;
