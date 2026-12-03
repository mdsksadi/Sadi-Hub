-- Private bucket for encrypted nightly backups. The backup workflow uses the
-- service role, which bypasses storage RLS; no anon/authenticated policies are
-- intentionally created here. Keep this bucket private.
insert into storage.buckets (id, name, public)
values ('backups', 'backups', false)
on conflict (id) do update
set public = false;
