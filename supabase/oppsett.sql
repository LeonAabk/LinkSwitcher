-- =====================================================================
-- LinkSwitcher: oppsett av databasen
-- Kjøres i Supabase → SQL Editor. Trygt å kjøre flere ganger.
--
-- Resultat:
--   * Alle kan lese lenkene (det trengs for at r.html skal virke).
--   * Alle kan telle et trykk, men ikke endre noe annet.
--   * Bare innloggede admin-brukere kan opprette, endre og slette.
-- =====================================================================

-- 1. Tabellen med lenker
create table if not exists public.links (
  id text primary key check (id ~ '^[a-z0-9][a-z0-9_-]*$'),
  target_url text not null check (target_url ~* '^https?://'),
  clicks bigint not null default 0,
  created_at timestamptz not null default now()
);

alter table public.links enable row level security;

-- 2. Alle kan lese lenkene
drop policy if exists "Alle kan lese lenker" on public.links;
create policy "Alle kan lese lenker" on public.links
  for select to anon, authenticated
  using (true);

-- 3. Liste over admin-brukere (ingen regler = ingen kan lese eller endre den via nettsiden)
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

-- 4. Bare admin kan opprette, endre og slette lenker
drop policy if exists "Admin oppretter" on public.links;
drop policy if exists "Admin endrer" on public.links;
drop policy if exists "Admin sletter" on public.links;

create policy "Admin oppretter" on public.links
  for insert to authenticated
  with check (public.is_admin());

create policy "Admin endrer" on public.links
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admin sletter" on public.links
  for delete to authenticated
  using (public.is_admin());

-- 5. Telling av trykk: alle kan legge til +1 på én lenke, ingenting annet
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

-- 6. Gjør deg selv til admin.
--    Opprett først brukeren din under Authentication → Users,
--    bytt ut e-posten under og kjør denne delen.
--    (Ikke lagre e-posten din i repoet.)
insert into public.admins (user_id)
select id from auth.users where email = 'DIN-EPOST-HER'
on conflict do nothing;

-- 7. Kontroll: skal vise én lese-regel og tre admin-regler, og minst én admin.
select policyname, cmd, roles from pg_policies where tablename = 'links';
select count(*) as antall_admins from public.admins;
