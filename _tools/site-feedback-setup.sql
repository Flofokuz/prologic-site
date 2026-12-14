-- Site feedback: where answers from the feedback panel (assets/site-feedback.js) are kept.
-- Optional. Until this table exists AND assets/auth-config.js has the Supabase url and anonKey,
-- the panel's "Send" button opens the visitor's email app with their answers instead.
-- Run once in the same Supabase project as sign-in: SQL Editor > New query > paste > Run.
-- Visitors can add a row but can never read, change or delete any row. Flofokuz reads them in
-- the dashboard: Table Editor > site_feedback.

create table if not exists public.site_feedback (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  page text not null default '' check (char_length(page) <= 200),
  answers jsonb not null default '{}'::jsonb check (pg_column_size(answers) <= 8000)
);

alter table public.site_feedback enable row level security;

drop policy if exists "feedback insert" on public.site_feedback;
create policy "feedback insert" on public.site_feedback
  for insert to anon, authenticated
  with check (true);
-- No select, update or delete policy: rows are write-only from the site.

grant insert on public.site_feedback to anon, authenticated;
