-- Writer accounts + approval workflow.
--
-- The site stays single-tenant: the owner keeps the existing posts.owner_id and
-- every guest post belongs to the same owner/tenant, while posts.author_id
-- points at the writer who created it. Writers can only create/edit drafts and
-- submitted ("pending") posts; only the owner can publish.

-- ---------------------------------------------------------------------------
-- Profiles can be writers as well as the single owner.
-- ---------------------------------------------------------------------------

alter table public.profiles
  drop constraint if exists profiles_role_check;
alter table public.profiles
  add constraint profiles_role_check check (role in ('owner', 'writer'));

-- Finance and donation categories belong to the owner's books, not to every
-- writer account. Guard the existing AFTER INSERT seeders so creating a writer
-- profile does not mint a parallel set of categories.
create or replace function public.seed_finance_categories()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.role <> 'owner' then
    return new;
  end if;

  insert into public.finance_categories (owner_id, name, kind)
  select new.id, c.name, c.kind
  from (values
    ('Salary', 'income'),
    ('Freelance', 'income'),
    ('Gift', 'income'),
    ('Other income', 'income'),
    ('Food', 'expense'),
    ('Housing', 'expense'),
    ('Transport', 'expense'),
    ('Health', 'expense'),
    ('Education', 'expense'),
    ('Other expense', 'expense')
  ) as c(name, kind)
  on conflict (owner_id, kind, name) do nothing;
  return new;
end;
$$;

create or replace function public.seed_donation_categories()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.role <> 'owner' then
    return new;
  end if;

  insert into public.donation_categories (owner_id, name, slug)
  select new.id, v.name, v.slug
  from (values
    ('Charity', 'charity'),
    ('Mosque', 'mosque'),
    ('Orphanage', 'orphanage'),
    ('Education', 'education'),
    ('Medical support', 'medical_support'),
    ('Family assistance', 'family_assistance'),
    ('Disaster relief', 'disaster_relief'),
    ('Religious', 'religious'),
    ('Community', 'community'),
    ('Other', 'other')
  ) as v(name, slug)
  on conflict (owner_id, slug) do nothing;
  return new;
end;
$$;

create or replace function public.is_writer()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.role = 'writer'
      and p.status = 'active'
  );
$$;

revoke all on function public.is_writer() from public, anon;
grant execute on function public.is_writer() to authenticated;

-- The single owner's profile id. Guest posts keep pointing at this tenant so
-- the existing owner queries, moderation screens and audit trail keep working.
create or replace function public.site_owner_id()
returns uuid
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select p.id
  from public.profiles p
  where p.role = 'owner'
    and p.status = 'active'
  order by p.created_at asc
  limit 1;
$$;

revoke all on function public.site_owner_id() from public, anon;
grant execute on function public.site_owner_id() to authenticated;

-- Called after sign-up/sign-in. It only ever creates the caller's own row and
-- hard-codes the writer role, so public sign-ups cannot mint an owner.
create or replace function public.ensure_writer_profile(
  p_display_name text default null
)
returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := (select auth.uid());
  v_email text;
  v_meta_name text;
  v_name text;
  v_role text;
begin
  if v_uid is null then
    raise exception 'Not authenticated' using errcode = '42501';
  end if;

  select u.email, u.raw_user_meta_data ->> 'display_name'
    into v_email, v_meta_name
  from auth.users u
  where u.id = v_uid;

  if v_email is null then
    raise exception 'Auth user not found' using errcode = '42501';
  end if;

  select p.role into v_role
  from public.profiles p
  where p.id = v_uid;

  if v_role is not null then
    return v_role;
  end if;

  v_name := coalesce(
    nullif(btrim(p_display_name), ''),
    nullif(btrim(v_meta_name), ''),
    split_part(v_email, '@', 1)
  );

  insert into public.profiles (id, email, display_name, role, status)
  values (v_uid, v_email, left(v_name, 100), 'writer', 'active')
  on conflict (id) do nothing;

  select p.role into v_role
  from public.profiles p
  where p.id = v_uid;

  return v_role;
end;
$$;

revoke all on function public.ensure_writer_profile(text) from public, anon;
grant execute on function public.ensure_writer_profile(text) to authenticated;

-- Author cards need a name and photo without exposing profiles.email or other
-- private columns. Kept separate from public_profiles_v, which stays owner-only.
create or replace view public.public_author_profiles_v
with (security_barrier = true) as
select
  p.id,
  p.display_name,
  p.headline,
  p.avatar_path,
  p.role,
  p.created_at
from public.profiles p
where p.status = 'active'
  and p.role in ('owner', 'writer');

revoke all on public.public_author_profiles_v from public;
grant select on public.public_author_profiles_v to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Profile policies: writers manage their own public details; the owner can
-- read every profile for moderation. Identity columns stay trigger-protected.
-- ---------------------------------------------------------------------------

create policy profiles_writer_self_read on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) and public.is_writer());

create policy profiles_writer_self_update on public.profiles
  for update to authenticated
  using (id = (select auth.uid()) and public.is_writer())
  with check (id = (select auth.uid()) and public.is_writer());

create policy profiles_owner_read_all on public.profiles
  for select to authenticated
  using (public.is_owner());

-- ---------------------------------------------------------------------------
-- Posts gain a pending state and moderation metadata.
-- ---------------------------------------------------------------------------

alter table public.posts
  drop constraint if exists posts_status_check;
alter table public.posts
  add constraint posts_status_check
  check (status in ('draft', 'pending', 'scheduled', 'published', 'archived'));

alter table public.posts
  add column if not exists submitted_at timestamptz,
  add column if not exists reviewed_at timestamptz,
  add column if not exists review_note text;

alter table public.posts
  drop constraint if exists posts_pending_has_submitted;
alter table public.posts
  add constraint posts_pending_has_submitted
  check (status <> 'pending' or submitted_at is not null);

create index if not exists posts_pending_idx
  on public.posts (submitted_at desc)
  where status = 'pending' and deleted_at is null;

comment on column public.posts.submitted_at is
  'When a writer last sent this post to the owner for review';
comment on column public.posts.reviewed_at is
  'When the owner last approved the post or requested changes';
comment on column public.posts.review_note is
  'Owner feedback shown to the writer after a changes request';

-- ---------------------------------------------------------------------------
-- Writer post policies. Existing owner and public policies remain; these add
-- the least privilege a writer needs and cap every write below "published".
-- ---------------------------------------------------------------------------

create policy posts_writer_read on public.posts
  for select to authenticated
  using (author_id = (select auth.uid()) and public.is_writer());

create policy posts_writer_insert on public.posts
  for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and public.is_writer()
    and owner_id = public.site_owner_id()
    and status in ('draft', 'pending')
    and published_at is null
    and scheduled_for is null
    and is_featured = false
    and deleted_at is null
  );

create policy posts_writer_update on public.posts
  for update to authenticated
  using (
    author_id = (select auth.uid())
    and public.is_writer()
    and status in ('draft', 'pending')
    and deleted_at is null
  )
  with check (
    author_id = (select auth.uid())
    and public.is_writer()
    and owner_id = public.site_owner_id()
    and status in ('draft', 'pending')
    and published_at is null
    and scheduled_for is null
    and is_featured = false
    and deleted_at is null
  );

create policy posts_writer_delete on public.posts
  for delete to authenticated
  using (
    author_id = (select auth.uid())
    and public.is_writer()
    and status in ('draft', 'pending')
  );

create policy post_tags_writer_all on public.post_tags
  for all to authenticated
  using (
    exists (
      select 1
      from public.posts p
      where p.id = public.post_tags.post_id
        and p.author_id = (select auth.uid())
        and p.status in ('draft', 'pending')
        and p.deleted_at is null
        and public.is_writer()
    )
  )
  with check (
    exists (
      select 1
      from public.posts p
      where p.id = public.post_tags.post_id
        and p.author_id = (select auth.uid())
        and p.status in ('draft', 'pending')
        and p.deleted_at is null
        and public.is_writer()
    )
  );

-- ---------------------------------------------------------------------------
-- Storage: writers may manage images inside their own folder in the public
-- portfolio bucket (avatars and post covers).
-- ---------------------------------------------------------------------------

create policy portfolio_objects_writer_all on storage.objects
  for all to authenticated
  using (
    bucket_id = 'portfolio'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.is_writer()
  )
  with check (
    bucket_id = 'portfolio'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.is_writer()
  );
