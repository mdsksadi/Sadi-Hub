-- Blog comments are public submissions moderated by the owner. Readers may
-- insert only pending comments on live posts; only the owner can read pending
-- or rejected rows and change their status.

create table public.post_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  author_name text not null,
  body text not null,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  moderated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint post_comments_name_length
    check (char_length(btrim(author_name)) between 2 and 80),
  constraint post_comments_body_length
    check (char_length(btrim(body)) between 2 and 4000)
);

create index post_comments_post_idx
  on public.post_comments (post_id, created_at)
  where status = 'approved';

create index post_comments_status_idx
  on public.post_comments (status, created_at desc);

comment on table public.post_comments is
  'Reader comments. Public submissions start pending and become visible only after owner approval.';

create trigger post_comments_set_updated_at
  before update on public.post_comments
  for each row execute function public.set_updated_at();
create trigger post_comments_audit
  after insert or update or delete on public.post_comments
  for each row execute function public.audit_mutation();

alter table public.post_comments enable row level security;

create policy post_comments_public_read on public.post_comments
  for select to anon, authenticated
  using (
    status = 'approved'
    and exists (
      select 1 from public.posts p
      where p.id = public.post_comments.post_id
        and p.status = 'published'
        and p.published_at <= now()
        and p.deleted_at is null
    )
  );

create policy post_comments_public_insert on public.post_comments
  for insert to anon, authenticated
  with check (
    status = 'pending'
    and moderated_at is null
    and exists (
      select 1 from public.posts p
      where p.id = public.post_comments.post_id
        and p.status = 'published'
        and p.published_at <= now()
        and p.deleted_at is null
    )
  );

create policy post_comments_owner_all on public.post_comments
  for all to authenticated
  using (public.is_owner())
  with check (public.is_owner());

-- Supabase grants broad default privileges on new public tables. Replace them
-- with the exact privileges RLS expects so anon can never truncate or update.
revoke all on public.post_comments from anon, authenticated;
grant select, insert on public.post_comments to anon;
grant select, insert, update, delete on public.post_comments to authenticated;
