-- Music and motion: the site's music player and its short pose or move loops.
-- Run once in the "W.I.N. Database" Supabase project (the same project as sign-in and W.I.N.):
--   SQL Editor > New query > paste all of this > Run.
-- Running it again is safe: it only adds what's missing and resets the rules.
--
-- Who can do what
--   Visitors (signed in or not): read the tracks and loops marked live, and play their files.
--   Admins (accounts on win_admins, the same list as the W.I.N. desk): upload, change, hide and
--     delete tracks and loops from /master/.
--   Nobody else can upload, change or delete anything.
--
-- Files live in the public "site-media" bucket, so the site can stream them without signing
-- each link. Anyone who has a file's address can play it, which is the point of a site player.
-- Never upload anything here that isn't meant for the public site.

-- ---------- the admin list (made by win-setup.sql; repeated so this file also runs alone) ----------
create table if not exists public.win_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now(),
  note text
);
alter table public.win_admins enable row level security;

create or replace function public.win_is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.win_admins a where a.user_id = auth.uid());
$$;
revoke all on function public.win_is_admin() from public;
grant execute on function public.win_is_admin() to anon, authenticated;

-- ---------- tracks ----------
create table if not exists public.site_tracks (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  title text not null check (char_length(title) between 1 and 120),
  artist text check (char_length(artist) <= 120),
  path text not null check (path ~ '^tracks/[A-Za-z0-9-]+\.(mp3|m4a|aac|ogg|oga|wav|webm)$'),
  mime text check (char_length(mime) <= 60),
  seconds numeric check (seconds >= 0 and seconds <= 3600),
  size_bytes integer check (size_bytes >= 0),
  sort integer not null default 0,
  live boolean not null default true,
  updated_at timestamptz not null default now()
);
alter table public.site_tracks enable row level security;

drop policy if exists "site tracks read live" on public.site_tracks;
drop policy if exists "site tracks admin" on public.site_tracks;
create policy "site tracks read live" on public.site_tracks
  for select to anon, authenticated using (live);
create policy "site tracks admin" on public.site_tracks
  for all to authenticated using (public.win_is_admin()) with check (public.win_is_admin());

-- ---------- motion loops ----------
-- spot: where on the site the loop plays. The list of spots lives in /assets/media.js (SPOTS).
create table if not exists public.site_loops (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  label text not null check (char_length(label) between 1 and 120),
  spot text not null check (spot ~ '^[a-z0-9-]{1,30}$'),
  path text not null check (path ~ '^loops/[A-Za-z0-9-]+\.(mp4|webm|gif)$'),
  poster_path text check (poster_path ~ '^posters/[A-Za-z0-9-]+\.(jpg|webp|png)$'),
  mime text check (char_length(mime) <= 60),
  seconds numeric check (seconds >= 0 and seconds <= 30),
  size_bytes integer check (size_bytes >= 0),
  sort integer not null default 0,
  live boolean not null default true,
  updated_at timestamptz not null default now()
);
alter table public.site_loops enable row level security;

drop policy if exists "site loops read live" on public.site_loops;
drop policy if exists "site loops admin" on public.site_loops;
create policy "site loops read live" on public.site_loops
  for select to anon, authenticated using (live);
create policy "site loops admin" on public.site_loops
  for all to authenticated using (public.win_is_admin()) with check (public.win_is_admin());

-- ---------- table access (row rules above decide which rows) ----------
revoke all on public.site_tracks, public.site_loops from anon;
grant select on public.site_tracks, public.site_loops to anon;
grant select, insert, update, delete on public.site_tracks, public.site_loops to authenticated;

-- ---------- the public media bucket ----------
-- tracks/<id>.<ext>, loops/<id>.<ext>, posters/<id>.jpg. 25 MB cap per file (the desk keeps
-- loops far smaller). Audio, short video, GIF and still pictures only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-media', 'site-media', true, 26214400,
        array['audio/mpeg', 'audio/mp3', 'audio/mp4', 'audio/x-m4a', 'audio/aac', 'audio/ogg', 'audio/wav', 'audio/x-wav',
              'audio/wave', 'audio/webm', 'video/mp4', 'video/webm', 'image/gif', 'image/jpeg', 'image/webp', 'image/png'])
on conflict (id) do update
  set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "site media admin read" on storage.objects;
drop policy if exists "site media admin add" on storage.objects;
drop policy if exists "site media admin change" on storage.objects;
drop policy if exists "site media admin delete" on storage.objects;
-- A public bucket already lets anyone play a file by its address; listing and writing stay with admins.
create policy "site media admin read" on storage.objects
  for select to authenticated using (bucket_id = 'site-media' and public.win_is_admin());
create policy "site media admin add" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'site-media' and public.win_is_admin()
              and (storage.foldername(name))[1] in ('tracks', 'loops', 'posters'));
create policy "site media admin change" on storage.objects
  for update to authenticated using (bucket_id = 'site-media' and public.win_is_admin())
  with check (bucket_id = 'site-media' and public.win_is_admin());
create policy "site media admin delete" on storage.objects
  for delete to authenticated using (bucket_id = 'site-media' and public.win_is_admin());
