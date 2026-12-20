-- =============================================================================
-- NoiseWatch – Smart Noise Pollution Complaint & Monitoring Portal
-- Supabase (PostgreSQL) schema, triggers, RLS policies, storage policies & RPCs
-- Safe to run more than once (idempotent).
-- Run this file in: Supabase Dashboard -> SQL Editor -> New query -> Run
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 0. Extensions
-- -----------------------------------------------------------------------------
create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. Tables
-- -----------------------------------------------------------------------------

-- profiles: one row per auth.users record. `role` drives admin authorization.
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text not null default 'Citizen' check (char_length(full_name) between 2 and 80),
  email       text,
  phone       text check (phone is null or char_length(phone) <= 20),
  locality    text check (locality is null or char_length(locality) <= 120),
  role        text not null default 'citizen' check (role in ('citizen', 'admin')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- complaints: one row per noise report submitted by a citizen.
create table if not exists public.complaints (
  id               uuid primary key default gen_random_uuid(),
  reference_code   text not null unique
                   default ('NW-' || to_char(now(), 'YYYY') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))),
  user_id          uuid not null references public.profiles(id) on delete cascade,
  title            text not null check (char_length(title) between 5 and 120),
  category         text not null check (category in ('construction', 'traffic', 'loudspeakers', 'industrial', 'events', 'other')),
  location_address text not null check (char_length(location_address) between 5 and 220),
  latitude         double precision check (latitude is null or (latitude between -90 and 90)),
  longitude        double precision check (longitude is null or (longitude between -180 and 180)),
  description      text not null check (char_length(description) between 20 and 2000),
  occurred_at      timestamptz not null,
  severity         text not null check (severity in ('low', 'medium', 'high', 'critical')),
  image_path       text,
  status           text not null default 'submitted'
                   check (status in ('submitted', 'under_review', 'in_progress', 'resolved', 'rejected')),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  resolved_at      timestamptz,
  constraint complaints_coords_pair check ((latitude is null) = (longitude is null)),
  constraint complaints_image_path_owner check (image_path is null or image_path like (user_id::text || '/%'))
);

-- complaint_status_history: immutable audit trail of every status transition.
create table if not exists public.complaint_status_history (
  id            uuid primary key default gen_random_uuid(),
  complaint_id  uuid not null references public.complaints(id) on delete cascade,
  status        text not null check (status in ('submitted', 'under_review', 'in_progress', 'resolved', 'rejected')),
  note          text check (note is null or char_length(note) <= 500),
  changed_by    uuid references public.profiles(id) on delete set null,
  created_at    timestamptz not null default now()
);

-- admin_responses: official messages from administrators to the citizen.
create table if not exists public.admin_responses (
  id            uuid primary key default gen_random_uuid(),
  complaint_id  uuid not null references public.complaints(id) on delete cascade,
  admin_id      uuid not null references public.profiles(id) on delete cascade,
  message       text not null check (char_length(message) between 1 and 1200),
  created_at    timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 2. Indexes
-- -----------------------------------------------------------------------------
create index if not exists profiles_role_idx                    on public.profiles (role);
create index if not exists complaints_user_id_created_at_idx    on public.complaints (user_id, created_at desc);
create index if not exists complaints_status_idx                on public.complaints (status);
create index if not exists complaints_category_idx              on public.complaints (category);
create index if not exists complaints_severity_idx              on public.complaints (severity);
create index if not exists complaints_created_at_idx            on public.complaints (created_at desc);
create index if not exists complaints_geo_idx                   on public.complaints (latitude, longitude)
  where latitude is not null and longitude is not null;
create index if not exists complaint_status_history_complaint_idx on public.complaint_status_history (complaint_id, created_at);
create index if not exists complaint_status_history_changed_by_idx on public.complaint_status_history (changed_by);
create index if not exists admin_responses_complaint_idx        on public.admin_responses (complaint_id, created_at);
create index if not exists admin_responses_admin_idx            on public.admin_responses (admin_id);

-- -----------------------------------------------------------------------------
-- 3. Helper functions (SECURITY DEFINER avoids RLS recursion on profiles)
-- -----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- Keeps updated_at fresh and resolved_at in sync with status changes.
-- Runs as definer so it can write history rows that citizens cannot forge.
create or replace function public.complaints_before_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.updated_at := now();
  if new.status = 'resolved' and (old.status is distinct from 'resolved' or old.resolved_at is null) then
    new.resolved_at := now();
  elsif new.status <> 'resolved' then
    new.resolved_at := null;
  end if;
  return new;
end;
$$;

revoke all on function public.complaints_before_update() from public;

drop trigger if exists complaints_before_update on public.complaints;
create trigger complaints_before_update
  before update on public.complaints
  for each row execute function public.complaints_before_update();

-- Writes the initial "submitted" history row for every new complaint.
create or replace function public.complaints_after_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.complaint_status_history (complaint_id, status, note, changed_by)
  values (new.id, 'submitted', 'Complaint received by NoiseWatch.', new.user_id);
  return new;
end;
$$;

revoke all on function public.complaints_after_insert() from public;

drop trigger if exists complaints_after_insert on public.complaints;
create trigger complaints_after_insert
  after insert on public.complaints
  for each row execute function public.complaints_after_insert();

-- Creates a profile automatically whenever a user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, locality)
  values (
    new.id,
    coalesce(nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(coalesce(new.email, 'citizen'), '@', 1)),
    new.email,
    nullif(btrim(new.raw_user_meta_data ->> 'locality'), '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function public.handle_new_user() from public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- -----------------------------------------------------------------------------
-- 4. Row Level Security
-- -----------------------------------------------------------------------------
alter table public.profiles                enable row level security;
alter table public.complaints              enable row level security;
alter table public.complaint_status_history enable row level security;
alter table public.admin_responses         enable row level security;

-- profiles --------------------------------------------------------------------
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  to authenticated
  using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check (id = auth.uid() and role = 'citizen');

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- complaints ------------------------------------------------------------------
drop policy if exists "complaints_select_own_or_admin" on public.complaints;
create policy "complaints_select_own_or_admin"
  on public.complaints for select
  to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "complaints_insert_own" on public.complaints;
create policy "complaints_insert_own"
  on public.complaints for insert
  to authenticated
  with check (user_id = auth.uid() and status = 'submitted' and resolved_at is null);

drop policy if exists "complaints_update_admin" on public.complaints;
create policy "complaints_update_admin"
  on public.complaints for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "complaints_delete_admin" on public.complaints;
create policy "complaints_delete_admin"
  on public.complaints for delete
  to authenticated
  using (public.is_admin());

-- complaint_status_history ------------------------------------------------------
drop policy if exists "history_select_owner_or_admin" on public.complaint_status_history;
create policy "history_select_owner_or_admin"
  on public.complaint_status_history for select
  to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.complaints c
      where c.id = complaint_id and c.user_id = auth.uid()
    )
  );

drop policy if exists "history_insert_admin" on public.complaint_status_history;
create policy "history_insert_admin"
  on public.complaint_status_history for insert
  to authenticated
  with check (public.is_admin() and changed_by = auth.uid());

-- admin_responses ---------------------------------------------------------------
drop policy if exists "responses_select_owner_or_admin" on public.admin_responses;
create policy "responses_select_owner_or_admin"
  on public.admin_responses for select
  to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.complaints c
      where c.id = complaint_id and c.user_id = auth.uid()
    )
  );

drop policy if exists "responses_insert_admin" on public.admin_responses;
create policy "responses_insert_admin"
  on public.admin_responses for insert
  to authenticated
  with check (public.is_admin() and admin_id = auth.uid());

-- -----------------------------------------------------------------------------
-- 5. Column-level privileges
--    Citizens may edit only their own profile text fields and may never change
--    their own role (privileges are column-scoped; RLS alone cannot stop that).
-- -----------------------------------------------------------------------------
revoke all on table public.profiles from anon, authenticated;
grant select on table public.profiles to authenticated;
grant insert (id, full_name, email, phone, locality, role) on table public.profiles to authenticated;
grant update (full_name, phone, locality) on table public.profiles to authenticated;

revoke all on table public.complaints from anon, authenticated;
grant select, delete on table public.complaints to authenticated;
grant insert (user_id, title, category, location_address, latitude, longitude, description, occurred_at, severity, image_path) on table public.complaints to authenticated;
grant update (status, title, category, location_address, latitude, longitude, description, occurred_at, severity, image_path) on table public.complaints to authenticated;

revoke all on table public.complaint_status_history from anon, authenticated;
grant select, insert on table public.complaint_status_history to authenticated;

revoke all on table public.admin_responses from anon, authenticated;
grant select, insert on table public.admin_responses to authenticated;

-- -----------------------------------------------------------------------------
-- 6. RPCs (all SECURITY DEFINER, explicit authorization checks inside)
-- -----------------------------------------------------------------------------

-- Aggregate-only public statistics for the landing page (no personal data).
create or replace function public.public_stats()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with status_counts as (
    select status, count(*)::int as n from public.complaints group by status
  ),
  category_counts as (
    select category, count(*)::int as n from public.complaints group by category
  ),
  severity_counts as (
    select severity, count(*)::int as n from public.complaints group by severity
  ),
  monthly_counts as (
    select to_char(date_trunc('month', created_at), 'YYYY-MM') as month, count(*)::int as n
    from public.complaints
    where created_at >= date_trunc('month', now()) - interval '5 months'
    group by 1
  ),
  resolution as (
    select round(avg(extract(epoch from (resolved_at - created_at)) / 3600.0)::numeric, 1) as avg_hours
    from public.complaints
    where status = 'resolved' and resolved_at is not null
  )
  select jsonb_build_object(
    'total', (select count(*)::int from public.complaints),
    'by_status', coalesce((select jsonb_object_agg(status, n) from status_counts), '{}'::jsonb),
    'by_category', coalesce((select jsonb_object_agg(category, n) from category_counts), '{}'::jsonb),
    'by_severity', coalesce((select jsonb_object_agg(severity, n) from severity_counts), '{}'::jsonb),
    'avg_resolution_hours', coalesce((select avg_hours from resolution), null),
    'monthly', coalesce((
      select jsonb_agg(jsonb_build_object('month', month, 'count', n) order by month)
      from monthly_counts
    ), '[]'::jsonb)
  );
$$;

revoke all on function public.public_stats() from public;
grant execute on function public.public_stats() to anon, authenticated;

-- Full statistics for administrators only.
create or replace function public.admin_stats()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;
  return public.public_stats();
end;
$$;

revoke all on function public.admin_stats() from public;
grant execute on function public.admin_stats() to authenticated;

-- Atomically updates status, appends history and (optionally) an admin response.
create or replace function public.admin_update_complaint(
  p_complaint_id uuid,
  p_status       text,
  p_note         text default null,
  p_response     text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor    uuid := auth.uid();
  v_current  text;
  v_note     text := nullif(btrim(coalesce(p_note, '')), '');
  v_response text := nullif(btrim(coalesce(p_response, '')), '');
  v_history_id uuid;
  v_response_id uuid;
begin
  if v_actor is null or not public.is_admin() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;

  if p_status is null or p_status not in ('submitted', 'under_review', 'in_progress', 'resolved', 'rejected') then
    raise exception 'Invalid status' using errcode = '22023';
  end if;

  select status into v_current
  from public.complaints
  where id = p_complaint_id
  for update;

  if not found then
    raise exception 'Complaint not found' using errcode = 'P0002';
  end if;

  if v_current is distinct from p_status then
    update public.complaints set status = p_status where id = p_complaint_id;
    insert into public.complaint_status_history (complaint_id, status, note, changed_by)
    values (p_complaint_id, p_status, v_note, v_actor)
    returning id into v_history_id;
  elsif v_note is not null then
    insert into public.complaint_status_history (complaint_id, status, note, changed_by)
    values (p_complaint_id, v_current, v_note, v_actor)
    returning id into v_history_id;
  end if;

  if v_response is not null then
    insert into public.admin_responses (complaint_id, admin_id, message)
    values (p_complaint_id, v_actor, left(v_response, 1200))
    returning id into v_response_id;
  end if;

  return jsonb_build_object(
    'complaint_id', p_complaint_id,
    'status', p_status,
    'status_changed', v_current is distinct from p_status,
    'history_id', v_history_id,
    'response_id', v_response_id
  );
end;
$$;

revoke all on function public.admin_update_complaint(uuid, text, text, text) from public;
grant execute on function public.admin_update_complaint(uuid, text, text, text) to authenticated;

-- -----------------------------------------------------------------------------
-- 7. Storage: private bucket + owner/admin-only object policies
--    Objects are stored under "<auth.uid()>/<file>" and served through signed URLs.
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('complaint-images', 'complaint-images', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "complaint_images_insert_own_folder" on storage.objects;
create policy "complaint_images_insert_own_folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'complaint-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "complaint_images_select_owner_or_admin" on storage.objects;
create policy "complaint_images_select_owner_or_admin"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'complaint-images'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
  );

drop policy if exists "complaint_images_update_owner" on storage.objects;
create policy "complaint_images_update_owner"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'complaint-images' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'complaint-images' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "complaint_images_delete_owner_or_admin" on storage.objects;
create policy "complaint_images_delete_owner_or_admin"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'complaint-images'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
  );

-- =============================================================================
-- 8. Promote an administrator (run manually after creating the account)
--    update public.profiles set role = 'admin' where email = 'you@example.com';
-- =============================================================================
