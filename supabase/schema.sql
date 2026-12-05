-- Brazilian Cloud: database schema (Phase 1–3 — Auth, Isolation, Audit & Admin)
-- Safe to run multiple times in Supabase SQL Editor.
-- All user-owned rows are protected with Row Level Security (RLS).

create extension if not exists pgcrypto;

do $$
begin
  create type public.device_status as enum (
    'offline', 'provisioning', 'online', 'connecting', 'stopping', 'error'
  );
exception
  when duplicate_object then null;
end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  preferred_language text not null default 'pt' check (preferred_language in ('pt', 'en')),
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles
  add column if not exists role text not null default 'user'
  check (role in ('user', 'admin'));

create table if not exists public.devices (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 40),
  status public.device_status not null default 'offline',
  provider_instance_id text,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz
);

create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  device_id uuid not null references public.devices(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'requested'
    check (status in ('requested', 'starting', 'active', 'stopping', 'completed', 'failed')),
  started_at timestamptz,
  ended_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.device_events (
  id uuid primary key default gen_random_uuid(),
  device_id uuid references public.devices(id) on delete set null,
  owner_id uuid not null references auth.users(id) on delete cascade,
  device_name text not null,
  event_type text not null check (event_type in ('created', 'renamed', 'status_changed', 'deleted')),
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists devices_owner_id_idx on public.devices(owner_id);
create index if not exists sessions_owner_id_idx on public.sessions(owner_id);
create index if not exists sessions_device_id_idx on public.sessions(device_id);
create index if not exists device_events_owner_created_idx on public.device_events(owner_id, created_at desc);
create index if not exists device_events_device_id_idx on public.device_events(device_id);

-- Private schema helper for admin RLS checks (not exposed via PostgREST RPC)
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create or replace function private.is_admin()
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

revoke all on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated;

alter table public.profiles enable row level security;
alter table public.devices enable row level security;
alter table public.sessions enable row level security;
alter table public.device_events enable row level security;

-- Profiles RLS
drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
  on public.profiles for select
  using ((select auth.uid()) = id or private.is_admin());

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check ((select auth.uid()) = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Devices RLS
drop policy if exists "Users can read own devices" on public.devices;
create policy "Users can read own devices"
  on public.devices for select
  using ((select auth.uid()) = owner_id or private.is_admin());

drop policy if exists "Users can create own devices" on public.devices;
create policy "Users can create own devices"
  on public.devices for insert
  with check (
    (select auth.uid()) = owner_id
    and status = 'offline'
    and provider_instance_id is null
  );

drop policy if exists "Users can update own device names" on public.devices;
create policy "Users can update own device names"
  on public.devices for update
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

drop policy if exists "Users can delete own devices" on public.devices;
create policy "Users can delete own devices"
  on public.devices for delete
  using ((select auth.uid()) = owner_id);

-- Sessions & Device Events RLS (read-only for browser clients)
drop policy if exists "Users can read own sessions" on public.sessions;
create policy "Users can read own sessions"
  on public.sessions for select
  using ((select auth.uid()) = owner_id or private.is_admin());

drop policy if exists "Users can read own device events" on public.device_events;
create policy "Users can read own device events"
  on public.device_events for select
  using ((select auth.uid()) = owner_id or private.is_admin());

-- Prevent authenticated browser clients from altering server-managed device fields
create or replace function public.protect_device_server_fields()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if (select auth.role()) = 'authenticated' then
    if new.owner_id is distinct from old.owner_id
      or new.status is distinct from old.status
      or new.provider_instance_id is distinct from old.provider_instance_id
      or new.last_seen_at is distinct from old.last_seen_at
      or new.created_at is distinct from old.created_at
    then
      raise exception 'Only display_name can be updated by client applications.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists protect_device_server_fields_trigger on public.devices;
create trigger protect_device_server_fields_trigger
  before update on public.devices
  for each row execute procedure public.protect_device_server_fields();

-- Prevent authenticated browser clients from setting or escalating profiles.role
create or replace function public.protect_profile_role_field()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if (select auth.role()) = 'authenticated' then
    if tg_op = 'INSERT' and new.role is distinct from 'user' then
      raise exception 'Role cannot be assigned by client applications.';
    end if;
    if tg_op = 'UPDATE' and new.role is distinct from old.role then
      raise exception 'Role cannot be modified by client applications.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile_role_trigger on public.profiles;
create trigger protect_profile_role_trigger
  before insert or update on public.profiles
  for each row execute procedure public.protect_profile_role_field();

-- Keep profiles.updated_at fresh automatically
create or replace function public.set_profiles_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_profiles_updated on public.profiles;
create trigger on_profiles_updated
  before update on public.profiles
  for each row execute procedure public.set_profiles_updated_at();

-- Auto-create profile row when a new user registers
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Automatic device lifecycle audit log trigger
create or replace function public.log_device_lifecycle_event()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.device_events (device_id, owner_id, device_name, event_type, details)
    values (new.id, new.owner_id, new.display_name, 'created', jsonb_build_object('status', new.status));
    return new;
  elsif tg_op = 'UPDATE' then
    if new.display_name is distinct from old.display_name then
      insert into public.device_events (device_id, owner_id, device_name, event_type, details)
      values (
        new.id,
        new.owner_id,
        new.display_name,
        'renamed',
        jsonb_build_object('previous_name', old.display_name, 'new_name', new.display_name)
      );
    end if;
    if new.status is distinct from old.status then
      insert into public.device_events (device_id, owner_id, device_name, event_type, details)
      values (
        new.id,
        new.owner_id,
        new.display_name,
        'status_changed',
        jsonb_build_object('from', old.status, 'to', new.status)
      );
    end if;
    return new;
  elsif tg_op = 'DELETE' then
    insert into public.device_events (device_id, owner_id, device_name, event_type, details)
    values (null, old.owner_id, old.display_name, 'deleted', jsonb_build_object('last_status', old.status));
    return old;
  end if;
  return null;
end;
$$;

drop trigger if exists log_device_lifecycle_trigger on public.devices;
create trigger log_device_lifecycle_trigger
  after insert or update or delete on public.devices
  for each row execute procedure public.log_device_lifecycle_event();

revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.protect_device_server_fields() from public, anon, authenticated;
revoke all on function public.protect_profile_role_field() from public, anon, authenticated;
revoke all on function public.set_profiles_updated_at() from public, anon, authenticated;
revoke all on function public.log_device_lifecycle_event() from public, anon, authenticated;

-- Etapa 04: Provisioning queue, resource usage metrics, server logs, and Realtime
create table if not exists public.provisioning_jobs (
  id uuid primary key default gen_random_uuid(),
  device_id uuid not null references public.devices(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  action text not null check (action in ('start', 'stop')),
  status text not null default 'queued'
    check (status in ('queued', 'processing', 'completed', 'failed', 'cancelled')),
  attempts integer not null default 0,
  error_message text,
  created_at timestamptz not null default now(),
  started_at timestamptz,
  completed_at timestamptz
);

create index if not exists provisioning_jobs_status_created_idx
  on public.provisioning_jobs(status, created_at asc);
create index if not exists provisioning_jobs_owner_idx
  on public.provisioning_jobs(owner_id, created_at desc);
create index if not exists provisioning_jobs_device_idx
  on public.provisioning_jobs(device_id);

create table if not exists public.resource_usage (
  id uuid primary key default gen_random_uuid(),
  device_id uuid references public.devices(id) on delete set null,
  session_id uuid references public.sessions(id) on delete set null,
  owner_id uuid not null references auth.users(id) on delete cascade,
  cpu_percent numeric(5,2) not null default 0 check (cpu_percent >= 0 and cpu_percent <= 100),
  memory_mb integer not null default 0 check (memory_mb >= 0),
  storage_mb integer not null default 0 check (storage_mb >= 0),
  duration_seconds integer not null default 0 check (duration_seconds >= 0),
  recorded_at timestamptz not null default now()
);

create index if not exists resource_usage_owner_recorded_idx
  on public.resource_usage(owner_id, recorded_at desc);
create index if not exists resource_usage_device_idx
  on public.resource_usage(device_id);
create index if not exists resource_usage_session_idx
  on public.resource_usage(session_id);

create table if not exists public.server_logs (
  id uuid primary key default gen_random_uuid(),
  level text not null check (level in ('info', 'warn', 'error')),
  source text not null,
  message text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists server_logs_created_idx
  on public.server_logs(created_at desc);

alter table public.provisioning_jobs enable row level security;
alter table public.resource_usage enable row level security;
alter table public.server_logs enable row level security;

drop policy if exists "Users can read own provisioning jobs" on public.provisioning_jobs;
create policy "Users can read own provisioning jobs"
  on public.provisioning_jobs for select
  using ((select auth.uid()) = owner_id or private.is_admin());

drop policy if exists "Users can read own resource usage" on public.resource_usage;
create policy "Users can read own resource usage"
  on public.resource_usage for select
  using ((select auth.uid()) = owner_id or private.is_admin());

drop policy if exists "Admins can read server logs" on public.server_logs;
create policy "Admins can read server logs"
  on public.server_logs for select
  using (private.is_admin());

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'devices'
  ) then
    alter publication supabase_realtime add table public.devices;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'provisioning_jobs'
  ) then
    alter publication supabase_realtime add table public.provisioning_jobs;
  end if;
end $$;
