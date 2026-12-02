-- Phone OTP verification table (server-side only via service role / Postgres)
create table if not exists public.phone_otp_codes (
  phone text primary key,
  otp_hash text not null,
  full_name text not null default '',
  role text not null default 'citizen' check (role in ('citizen', 'officer')),
  attempts integer not null default 0,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

alter table public.phone_otp_codes enable row level security;

-- Update handle_new_user trigger so metadata auth_provider & phone are preserved cleanly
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
  v_phone text;
  v_display_email text;
begin
  v_phone := coalesce(new.phone, new.raw_user_meta_data->>'phone');
  v_display_email := case
    when new.email like '%@phone.govflow.local' then null
    else new.email
  end;
  v_name := coalesce(
    nullif(new.raw_user_meta_data->>'full_name', ''),
    nullif(new.raw_user_meta_data->>'name', ''),
    split_part(coalesce(v_display_email, v_phone, 'Citizen'), '@', 1)
  );
  v_role := case
    when new.raw_user_meta_data->>'role' = 'officer' then 'officer'
    else 'citizen'
  end;
  v_provider := coalesce(
    nullif(new.raw_user_meta_data->>'auth_provider', ''),
    nullif(new.raw_app_meta_data->>'provider', ''),
    'email'
  );
  v_avatar := coalesce(
    nullif(new.raw_user_meta_data->>'avatar_url', ''),
    nullif(new.raw_user_meta_data->>'picture', '')
  );

  insert into public.user_profiles (
    id, full_name, email, phone, role, auth_provider, avatar_url, last_login_at
  )
  values (
    new.id, v_name, v_display_email, v_phone, v_role, v_provider, v_avatar, now()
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
