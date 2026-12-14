-- Members-only downloads: a private storage bucket that only signed-in members can read.
-- Run once in the W.I.N. Database project: SQL Editor > New query > paste all of this > Run.
-- Running it again is safe.
-- Files get there from GitHub (.github/workflows/member-downloads.yml), which needs the
-- repository secret SUPABASE_SECRET_KEY (see _tools/README.md, "Members-only downloads").

insert into storage.buckets (id, name, public, file_size_limit)
values ('member-downloads', 'member-downloads', false, 20971520)
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit;

-- Signed-in members can read (download) the files. Nobody can list, add or change them from the
-- site; uploads come only from the GitHub workflow's secret key, which skips these rules.
drop policy if exists "member downloads: members can read" on storage.objects;
create policy "member downloads: members can read"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'member-downloads');
