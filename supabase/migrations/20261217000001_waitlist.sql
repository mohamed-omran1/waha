-- Waitlist storage is server-only (service_role). No client role may read,
-- write, update, or delete these rows; RLS stays enabled with no policies as
-- defense in depth, and privileges are revoked so denied calls raise 42501.

create table public.waitlist_signups (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  locale text not null check (locale in ('en', 'ar')),
  consent_at timestamptz not null,
  confirm_token_hash text unique,
  confirmed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.waitlist_attempts (
  id uuid primary key default gen_random_uuid(),
  ip_hash text not null,
  created_at timestamptz not null default now()
);

-- Supports per-IP rate-limit checks and TTL cleanup of old attempts.
create index waitlist_attempts_ip_hash_created_at_idx
  on public.waitlist_attempts (ip_hash, created_at);
create index waitlist_attempts_created_at_idx
  on public.waitlist_attempts (created_at);

alter table public.waitlist_signups enable row level security;
alter table public.waitlist_attempts enable row level security;

revoke all on table public.waitlist_signups from public, anon, authenticated;
revoke all on table public.waitlist_attempts from public, anon, authenticated;

grant all on table public.waitlist_signups to service_role;
grant all on table public.waitlist_attempts to service_role;
