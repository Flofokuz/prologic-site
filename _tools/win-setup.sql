-- W.I.N. Workforce Board: tables, row rules and the private resume bucket.
-- Run once in the "W.I.N. Database" Supabase project (the same project as sign-in):
--   SQL Editor > New query > paste all of this > Run.
-- Running it again is safe: it only adds what's missing and resets the rules.
--
-- Who can do what
--   Visitors (signed in or not): add a sign-up (win_intake), add an order (win_orders),
--     upload a resume into the private bucket, and read approved listings only.
--   Admins (accounts on win_admins): read, change and delete everything, including resumes.
--   Nobody else can read a sign-up, an order or a resume.
--
-- The admin list starts empty. After your first sign-in on /win/desk/, add yourself with the
-- step in _tools/README.md ("W.I.N. Workforce Board").

-- ---------- the admin list ----------
create table if not exists public.win_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now(),
  note text
);
alter table public.win_admins enable row level security;

-- True when the person asking is on the admin list. Security definer so the row rules below can
-- call it without giving anyone read access to win_admins itself.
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

drop policy if exists "win admins read" on public.win_admins;
create policy "win admins read" on public.win_admins
  for select to authenticated using (public.win_is_admin());
-- No insert, update or delete policy: the list is changed only in the SQL Editor.

-- ---------- sign-ups (private) ----------
create table if not exists public.win_intake (
  id uuid primary key,
  created_at timestamptz not null default now(),
  source text not null default 'win' check (source in ('win', 'groundlevel')),
  status text not null default 'pending' check (status in ('pending', 'held', 'approved', 'declined', 'removed')),
  -- private: only admins ever read these
  full_name text check (char_length(full_name) <= 200),
  phone text check (char_length(phone) <= 60),
  email text check (char_length(email) <= 200),
  address text check (char_length(address) <= 400),
  about text check (char_length(about) <= 4000),
  resume_path text check (char_length(resume_path) <= 300),
  resume_name text check (char_length(resume_name) <= 300),
  referred_by text check (char_length(referred_by) <= 200),
  consent boolean not null default false,
  consent_text text check (char_length(consent_text) <= 300),
  -- public draft: what can go on a card once approved
  category text check (char_length(category) <= 20),
  skills text[] not null default '{}' check (cardinality(skills) <= 40),
  past_jobs text[] not null default '{}' check (cardinality(past_jobs) <= 20),
  availability text[] not null default '{}' check (availability <@ array['wkd', 'eve', 'wke']::text[]),
  -- set at the desk
  listing_code text,
  desk_notes text,
  updated_at timestamptz not null default now()
);
alter table public.win_intake enable row level security;

drop policy if exists "win intake add" on public.win_intake;
drop policy if exists "win intake admin" on public.win_intake;
create policy "win intake add" on public.win_intake
  for insert to anon, authenticated
  with check (consent and status = 'pending' and listing_code is null and desk_notes is null);
create policy "win intake admin" on public.win_intake
  for all to authenticated using (public.win_is_admin()) with check (public.win_is_admin());

-- ---------- listings (public once approved) ----------
-- Only the public side lives here: no name, contact, address or link back to the sign-up.
create table if not exists public.win_listings (
  code text primary key check (code ~ '^W-[A-Z]{3,6}-[0-9]{3,}$'),
  created_at timestamptz not null default now(),
  category text not null,
  headline text not null check (char_length(headline) <= 160),
  skills text[] not null default '{}',
  past_jobs text[] not null default '{}',
  availability text[] not null default '{}',
  level text,
  status text not null default 'live' check (status in ('live', 'down')),
  updated_at timestamptz not null default now()
);
alter table public.win_listings enable row level security;

drop policy if exists "win listings read live" on public.win_listings;
drop policy if exists "win listings admin" on public.win_listings;
create policy "win listings read live" on public.win_listings
  for select to anon, authenticated using (status = 'live');
create policy "win listings admin" on public.win_listings
  for all to authenticated using (public.win_is_admin()) with check (public.win_is_admin());

-- ---------- client orders (private) ----------
create table if not exists public.win_orders (
  id uuid primary key,
  created_at timestamptz not null default now(),
  org text check (char_length(org) <= 200),
  contact_name text check (char_length(contact_name) <= 200),
  phone text check (char_length(phone) <= 60),
  email text check (char_length(email) <= 200),
  category text check (char_length(category) <= 20),
  headcount integer check (headcount between 1 and 500),
  skills_needed text check (char_length(skills_needed) <= 1000),
  start_date date,
  schedule text check (char_length(schedule) <= 400),
  area text check (char_length(area) <= 200),
  pay text check (char_length(pay) <= 200),
  card_codes text[] not null default '{}' check (cardinality(card_codes) <= 30),
  notes text check (char_length(notes) <= 4000),
  status text not null default 'New' check (status in ('New', 'Matching', 'Meet set', 'Filled', 'Closed')),
  matched text[] not null default '{}',
  desk_notes text,
  updated_at timestamptz not null default now()
);
alter table public.win_orders enable row level security;

drop policy if exists "win orders add" on public.win_orders;
drop policy if exists "win orders admin" on public.win_orders;
create policy "win orders add" on public.win_orders
  for insert to anon, authenticated
  with check (status = 'New' and cardinality(matched) = 0 and desk_notes is null);
create policy "win orders admin" on public.win_orders
  for all to authenticated using (public.win_is_admin()) with check (public.win_is_admin());

-- ---------- table access (row rules above decide which rows) ----------
revoke all on public.win_admins, public.win_intake, public.win_listings, public.win_orders from anon;
grant insert on public.win_intake, public.win_orders to anon;
grant select on public.win_listings to anon;
grant select on public.win_admins to authenticated;
grant select, insert, update, delete on public.win_intake, public.win_listings, public.win_orders to authenticated;

-- ---------- private resume bucket ----------
-- Files go in as intake/<sign-up id>/resume.<ext>. 5 MB cap; PDF and Word only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('win-resumes', 'win-resumes', false, 5242880,
        array['application/pdf', 'application/msword',
              'application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do update
  set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "win resumes add" on storage.objects;
drop policy if exists "win resumes admin read" on storage.objects;
drop policy if exists "win resumes admin delete" on storage.objects;
create policy "win resumes add" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'win-resumes' and (storage.foldername(name))[1] = 'intake');
create policy "win resumes admin read" on storage.objects
  for select to authenticated using (bucket_id = 'win-resumes' and public.win_is_admin());
create policy "win resumes admin delete" on storage.objects
  for delete to authenticated using (bucket_id = 'win-resumes' and public.win_is_admin());
-- No update policy: a resume can't be overwritten from the site.
