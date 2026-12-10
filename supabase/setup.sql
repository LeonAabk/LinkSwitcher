-- =====================================================================
-- LinkSwitcher: database setup
-- Run in Supabase → SQL Editor. Safe to run more than once.
--
-- Result:
--   * Everyone can read the links (r.html needs this to work).
--   * Everyone can count a click, but not change anything else.
--   * Only logged-in admin users can create, edit and delete.
-- =====================================================================

-- 1. The links table
create table if not exists public.links (
  id text primary key check (id ~ '^[a-z0-9][a-z0-9_-]*$'),
  target_url text not null check (target_url ~* '^https?://'),
  clicks bigint not null default 0,
  created_at timestamptz not null default now()
);

alter table public.links enable row level security;

-- 2. Everyone can read the links
drop policy if exists "Anyone can read links" on public.links;
create policy "Anyone can read links" on public.links
  for select to anon, authenticated
  using (true);

-- 3. List of admin users (no policies = nobody can read or change it through the site)
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- 4. Only admins can create, edit and delete links
drop policy if exists "Admins can create" on public.links;
drop policy if exists "Admins can edit" on public.links;
drop policy if exists "Admins can delete" on public.links;

create policy "Admins can create" on public.links
  for insert to authenticated
  with check (public.is_admin());

create policy "Admins can edit" on public.links
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete" on public.links
  for delete to authenticated
  using (public.is_admin());

-- 5. Click counting: everyone can add +1 to one link, nothing else
create or replace function public.count_click(link_id text)
returns void
language sql
security definer
set search_path = public
as $$
  update public.links
  set clicks = clicks + 1
  where id = lower(link_id);
$$;

revoke all on function public.count_click(text) from public;
grant execute on function public.count_click(text) to anon, authenticated;

-- 6. Make yourself an admin.
--    First create your user under Authentication → Users,
--    then replace the email below and run this part.
--    (Do not save your email in the repo.)
insert into public.admins (user_id)
select id from auth.users where email = 'YOUR-EMAIL-HERE'
on conflict do nothing;

-- 7. Check: should show one read policy, three admin policies and at least one admin.
select policyname, cmd, roles from pg_policies where tablename = 'links';
select count(*) as admin_count from public.admins;
