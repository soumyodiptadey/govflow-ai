-- GovFlow Ai Supabase Postgres Schema & Row-Level Security
create extension if not exists pgcrypto;

create table if not exists public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text,
  phone text,
  role text not null default 'citizen' check (role in ('citizen', 'officer')),
  auth_provider text not null default 'email',
  civic_id_masked text not null default '••••-••••-4821',
  verification_state text not null default 'Verified',
  avatar_url text,
  last_login_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.login_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  login_method text not null,
  identifier text not null default '',
  role text not null default 'citizen',
  user_agent text,
  created_at timestamptz not null default now()
);

create index if not exists idx_login_events_user_created
  on public.login_events (user_id, created_at desc);

create table if not exists public.user_applications (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  service_id text not null,
  service_name text not null,
  status text not null,
  record jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_user_applications_user_updated
  on public.user_applications (user_id, updated_at desc);

create table if not exists public.user_vault_documents (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  issuer text not null,
  portal_name text,
  portal_url text,
  status text not null default 'Verified',
  masked_number text not null,
  verified_at text not null,
  expires_at text not null,
  file_size text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_user_vault_documents_user
  on public.user_vault_documents (user_id, created_at desc);

alter table public.user_profiles enable row level security;
alter table public.login_events enable row level security;
alter table public.user_applications enable row level security;
alter table public.user_vault_documents enable row level security;

drop policy if exists "Users can view own profile" on public.user_profiles;
create policy "Users can view own profile"
  on public.user_profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.user_profiles;
create policy "Users can insert own profile"
  on public.user_profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.user_profiles;
create policy "Users can update own profile"
  on public.user_profiles for update
  using (auth.uid() = id);

drop policy if exists "Users can view own login events" on public.login_events;
create policy "Users can view own login events"
  on public.login_events for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own login events" on public.login_events;
create policy "Users can insert own login events"
  on public.login_events for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can view own applications" on public.user_applications;
create policy "Users can view own applications"
  on public.user_applications for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own applications" on public.user_applications;
create policy "Users can insert own applications"
  on public.user_applications for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own applications" on public.user_applications;
create policy "Users can update own applications"
  on public.user_applications for update
  using (auth.uid() = user_id);

drop policy if exists "Users can view own vault documents" on public.user_vault_documents;
create policy "Users can view own vault documents"
  on public.user_vault_documents for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own vault documents" on public.user_vault_documents;
create policy "Users can insert own vault documents"
  on public.user_vault_documents for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own vault documents" on public.user_vault_documents;
create policy "Users can delete own vault documents"
  on public.user_vault_documents for delete
  using (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
  v_role text;
  v_provider text;
  v_avatar text;
begin
  v_name := coalesce(
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'name',
    split_part(coalesce(new.email, new.phone, 'Citizen'), '@', 1)
  );
  v_role := case
    when new.raw_user_meta_data->>'role' = 'officer' then 'officer'
    else 'citizen'
  end;
  v_provider := coalesce(new.raw_app_meta_data->>'provider', 'email');
  v_avatar := new.raw_user_meta_data->>'avatar_url';

  insert into public.user_profiles (
    id, full_name, email, phone, role, auth_provider, avatar_url, last_login_at
  )
  values (
    new.id, v_name, new.email, new.phone, v_role, v_provider, v_avatar, now()
  )
  on conflict (id) do update
    set full_name = coalesce(nullif(excluded.full_name, ''), public.user_profiles.full_name),
        email = coalesce(excluded.email, public.user_profiles.email),
        phone = coalesce(excluded.phone, public.user_profiles.phone),
        auth_provider = excluded.auth_provider,
        avatar_url = coalesce(excluded.avatar_url, public.user_profiles.avatar_url),
        last_login_at = now(),
        updated_at = now();

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
