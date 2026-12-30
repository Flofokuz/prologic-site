-- Siege A Salt: progress that follows a signed-in player.
-- Run once in the W.I.N. Database project: SQL Editor > New query > paste all of this > Run.
-- Running it again is safe. Each player can read, write and delete only their own row.
create table if not exists public.game_saves (
  id uuid primary key references auth.users (id) on delete cascade,
  save jsonb not null check (jsonb_typeof(save) = 'object' and octet_length(save::text) < 2000000),
  updated_at timestamptz not null default now()
);
alter table public.game_saves enable row level security;
revoke all on public.game_saves from anon, authenticated;
grant select, insert, update, delete on public.game_saves to authenticated;
drop policy if exists "game saves read own" on public.game_saves;
drop policy if exists "game saves insert own" on public.game_saves;
drop policy if exists "game saves update own" on public.game_saves;
drop policy if exists "game saves delete own" on public.game_saves;
create policy "game saves read own"   on public.game_saves for select to authenticated using (auth.uid() = id);
create policy "game saves insert own" on public.game_saves for insert to authenticated with check (auth.uid() = id);
create policy "game saves update own" on public.game_saves for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
create policy "game saves delete own" on public.game_saves for delete to authenticated using (auth.uid() = id);
