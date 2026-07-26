alter table public.profiles
add column if not exists analytics_consent boolean not null default false;

create index if not exists profiles_analytics_consent_idx on public.profiles (analytics_consent);

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, timezone, analytics_consent)
  values (
    new.id,
    nullif(coalesce(new.raw_user_meta_data ->> 'display_name', ''), ''),
    coalesce(nullif(new.raw_user_meta_data ->> 'timezone', ''), 'UTC'),
    coalesce((new.raw_user_meta_data ->> 'analytics_consent')::boolean, false)
  )
  on conflict (id) do update set
    analytics_consent = excluded.analytics_consent;

  return new;
end;
$$;
