-- Prologic sign-in: the one table the site needs.
-- Run this once in the "W.I.N. Database" Supabase project (https://bddktxzyrwjuvdpipktn.supabase.co),
-- the one project for sign-in and the W.I.N. Workforce Board: SQL Editor > New query > paste > Run.
-- Each signed-in person can read and write only their own row. Flofokuz sees every row
-- in the Supabase dashboard (Table Editor > players), which is how "Flofokuz only" fields stay his.

create table if not exists public.players (
  id uuid primary key references auth.users (id) on delete cascade,
  site jsonb not null default '{}'::jsonb,         -- the profile's SITE side (tag, area, handle, crew, heard, email)
  consent jsonb not null default '{}'::jsonb,      -- the two consent ticks
  profile_updated text,
  town jsonb,                                      -- Town Map progress: rung, points, streak, log
  forged integer not null default 0,               -- StrateGems forged
  updated_at timestamptz not null default now()
);

alter table public.players enable row level security;

drop policy if exists "players read own" on public.players;
drop policy if exists "players insert own" on public.players;
drop policy if exists "players update own" on public.players;

create policy "players read own"   on public.players for select using (auth.uid() = id);
create policy "players insert own" on public.players for insert with check (auth.uid() = id);
create policy "players update own" on public.players for update using (auth.uid() = id) with check (auth.uid() = id);
-- No delete policy: people can't wipe their row from the site; deleting the account in
-- Authentication > Users removes the row with it.

-- The rules above say WHICH row a person may touch; this line lets signed-in people use the table at all.
-- Without it every save is refused. Signed-out visitors get nothing. (Undo: revoke select, insert, update
-- on public.players from authenticated;)
grant select, insert, update on public.players to authenticated;
