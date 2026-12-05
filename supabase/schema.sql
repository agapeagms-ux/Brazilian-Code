-- Brazilian Cloud: database schema (Phase 1 — Dashboard & Isolation)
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
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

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

create index if not exists devices_owner_id_idx on public.devices(owner_id);
create index if not exists sessions_owner_id_idx on public.sessions(owner_id);
create index if not exists sessions_device_id_idx on public.sessions(device_id);

alter table public.profiles enable row level security;
alter table public.devices enable row level security;
alter table public.sessions enable row level security;

-- Profiles RLS
drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
  on public.profiles for select
  using ((select auth.uid()) = id);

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
  using ((select auth.uid()) = owner_id);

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

-- Sessions RLS (read-only for browser clients; mutations handled by trusted backend)
drop policy if exists "Users can read own sessions" on public.sessions;
create policy "Users can read own sessions"
  on public.sessions for select
  using ((select auth.uid()) = owner_id);

-- Prevent authenticated browser clients from altering server-managed device fields.
-- Trusted backend requests using service_role bypass this check.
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

revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.protect_device_server_fields() from public, anon, authenticated;
revoke all on function public.set_profiles_updated_at() from public, anon, authenticated;
