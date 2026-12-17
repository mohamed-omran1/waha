-- Profiles mirror auth.users one-to-one.
-- No religion, health, or ethnicity data is stored on the server.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  locale text not null default 'en' check (locale in ('en', 'ar')),
  timezone text not null default 'UTC' check (char_length(timezone) > 0),
  week_start text not null default 'sun' check (week_start in ('sun', 'mon', 'fri', 'sat')),
  weekend_days text[] not null default array['sat', 'sun']::text[]
    check (
      weekend_days <@ array['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']::text[]
    ),
  numeral_style text not null default 'western'
    check (numeral_style in ('western', 'arabic_indic')),
  plan text not null default 'free' check (plan in ('free', 'plus', 'team', 'lifetime')),
  is_founding_member boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_own"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "profiles_update_own"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Least privilege: authenticated may read their row and update only these five
-- preference columns. Insert, delete, plan, and founding-status changes are
-- server-managed only.
revoke all on table public.profiles from public, anon, authenticated;

grant select on table public.profiles to authenticated;
grant update (locale, timezone, week_start, weekend_days, numeral_style)
  on table public.profiles to authenticated;

grant all on table public.profiles to service_role;
