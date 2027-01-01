-- Junk limits: stops one person or a script from flooding the forms that save to the database.
-- Run once in the "W.I.N. Database" Supabase project, after win-setup.sql and site-feedback-setup.sql:
--   SQL Editor > New query > paste all of this > Run.
-- Running it again is safe. It adds to the setup that's there and changes none of the existing rules.
-- To undo all of it, run the block at the bottom.
--
-- How it works
--   Each form entry is counted for the day, in total and per internet connection. Past the limit,
--   the database refuses the entry and the page tells the person to email us instead.
--   The limits are far above a busy day, so a whole room signing up on one Wi-Fi still gets in.
--   No address is kept: a connection is a scrambled code that changes every day, and a day's
--   codes are deleted when the next day's first entry comes in.
--   If the counting itself ever breaks, entries go through as if the limit weren't here.
--   The Siege A Salt tables aren't touched.

create schema if not exists guard;            -- not reachable from the website
revoke all on schema guard from public;

-- The numbers to change if a limit is ever too tight. Per day.
create table if not exists guard.limits (
  what text primary key,
  per_connection integer not null,
  everyone integer not null,
  max_bytes integer not null
);
insert into guard.limits (what, per_connection, everyone, max_bytes) values
  ('win_intake',    150, 1500, 60000),
  ('win_orders',     60,  600, 60000),
  ('site_feedback', 150, 1500, 20000),
  ('win_resumes',     0,  150, 0)             -- resume files: everyone together
on conflict (what) do nothing;

create table if not exists guard.hits (
  day date not null,
  what text not null,
  who text not null,                          -- '*' is everyone together
  n integer not null,
  primary key (day, what, who)
);
create table if not exists guard.salt (day date primary key, salt uuid not null);
alter table guard.limits enable row level security;
alter table guard.hits enable row level security;
alter table guard.salt enable row level security;
revoke all on guard.limits, guard.hits, guard.salt from public, anon, authenticated;

-- Counts one entry. Returns false when it's over a limit.
create or replace function guard.count_one(kind text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  today date := (now() at time zone 'utc')::date;
  lim guard.limits;
  addr text;
  ip inet;
  code text;
  mine integer := 0;
  total integer := 0;
begin
  select * into lim from guard.limits l where l.what = kind;
  if not found then return true; end if;

  insert into guard.salt (day, salt) values (today, gen_random_uuid()) on conflict do nothing;
  if found then
    delete from guard.salt s where s.day < today;
    delete from guard.hits h where h.day < today and h.who <> '*';
    delete from guard.hits h where h.day < today - 30;
  end if;

  addr := nullif(current_setting('request.headers', true), '')::json ->> 'cf-connecting-ip';
  if addr is not null then
    ip := addr::inet;
    if family(ip) = 6 then ip := network(set_masklen(ip, 64)); end if;   -- one home, one code
    select left(encode(sha256(convert_to(s.salt::text || host(ip), 'UTF8')), 'hex'), 20)
      into code from guard.salt s where s.day = today;
    insert into guard.hits as h (day, what, who, n) values (today, kind, code, 1)
      on conflict (day, what, who) do update set n = h.n + 1 returning h.n into mine;
  end if;
  insert into guard.hits as h (day, what, who, n) values (today, kind, '*', 1)
    on conflict (day, what, who) do update set n = h.n + 1 returning h.n into total;

  return mine <= lim.per_connection and total <= lim.everyone;
exception when others then
  return true;                                -- never lose a real entry to a counting fault
end;
$$;
revoke all on function guard.count_one(text) from public, anon, authenticated;

create or replace function guard.check_entry()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  most integer;
begin
  select l.max_bytes into most from guard.limits l where l.what = tg_table_name;
  if most > 0 and octet_length(to_jsonb(new)::text) > most then
    raise exception 'junk_limit: too big' using errcode = 'P0001';
  end if;
  if not guard.count_one(tg_table_name::text) then
    raise exception 'junk_limit: too many today' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
revoke all on function guard.check_entry() from public, anon, authenticated;

drop trigger if exists junk_limit on public.win_intake;
create trigger junk_limit before insert on public.win_intake
  for each row execute function guard.check_entry();
drop trigger if exists junk_limit on public.win_orders;
create trigger junk_limit before insert on public.win_orders
  for each row execute function guard.check_entry();
drop trigger if exists junk_limit on public.site_feedback;
create trigger junk_limit before insert on public.site_feedback
  for each row execute function guard.check_entry();

-- Resume files: counted from the files already there. When the day is full the sign-up page
-- still sends the person's form, without the file, and asks them to email it.
create or replace function guard.resumes_ok()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (select count(*) from storage.objects o
          where o.bucket_id = 'win-resumes' and o.created_at > now() - interval '1 day')
         < coalesce((select l.everyone from guard.limits l where l.what = 'win_resumes'), 2147483647);
$$;
revoke all on function guard.resumes_ok() from public;
grant execute on function guard.resumes_ok() to anon, authenticated;

drop policy if exists "win resumes daily limit" on storage.objects;
create policy "win resumes daily limit" on storage.objects
  as restrictive for insert to anon, authenticated
  with check (bucket_id <> 'win-resumes' or guard.resumes_ok());

-- The alert: the W.I.N. desk asks this and shows a warning when a day is unusually busy.
-- Empty for anyone who isn't on the admin list.
create or replace function public.junk_watch()
returns table (what text, today integer, most integer, one_connection integer, per_connection integer)
language sql
stable
security definer
set search_path = ''
as $$
  select l.what,
    case when l.what = 'win_resumes'
      then (select count(*)::integer from storage.objects o
            where o.bucket_id = 'win-resumes' and o.created_at > now() - interval '1 day')
      else coalesce((select h.n from guard.hits h
            where h.day = (now() at time zone 'utc')::date and h.what = l.what and h.who = '*'), 0) end,
    l.everyone,
    coalesce((select max(h.n) from guard.hits h
      where h.day = (now() at time zone 'utc')::date and h.what = l.what and h.who <> '*'), 0),
    l.per_connection
  from guard.limits l
  where public.win_is_admin();
$$;
revoke all on function public.junk_watch() from public, anon;
grant execute on function public.junk_watch() to authenticated;

-- ---------- undo everything above ----------
-- drop trigger if exists junk_limit on public.win_intake;
-- drop trigger if exists junk_limit on public.win_orders;
-- drop trigger if exists junk_limit on public.site_feedback;
-- drop policy if exists "win resumes daily limit" on storage.objects;
-- drop function if exists public.junk_watch();
-- drop schema if exists guard cascade;
