-- PostgREST 12+ no longer exposes the individual `request.jwt.claim.*`
-- settings, so the previous `current_setting('request.jwt.claim.role')` check
-- returned NULL even for a valid service-role request and every cron call
-- failed with "Not authorized". `auth.role()` reads both the legacy setting and
-- the current `request.jwt.claims` JSON, so use it here.
create or replace function public.publish_due_posts_for_cron()
returns table (id uuid, slug text)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'Not authorized' using errcode = '42501';
  end if;

  return query
  update public.posts p
     set status = 'published',
         published_at = coalesce(p.published_at, now()),
         updated_at = now()
   where p.status = 'scheduled'
     and p.deleted_at is null
     and p.scheduled_for <= now()
  returning p.id, p.slug;
end;
$$;

revoke all on function public.publish_due_posts_for_cron()
  from public, anon, authenticated;
grant execute on function public.publish_due_posts_for_cron()
  to service_role;
