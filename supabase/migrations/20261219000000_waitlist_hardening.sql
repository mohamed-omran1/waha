-- Waitlist hardening: normalized emails, explicit consent version, expiring
-- confirmation tokens, and an atomic per-IP attempt counter callable only by
-- service_role. Rate-limit hashes are short-lived HMAC keys, never permanent
-- identifiers.

-- Fail loudly before rewriting if existing rows would collide after
-- normalization instead of silently dropping or merging signups.
do $$
begin
  if exists (
    select 1
    from public.waitlist_signups
    group by lower(btrim(email))
    having count(*) > 1
  ) then
    raise exception 'waitlist_signups contains emails that collide after normalization';
  end if;
end;
$$;

update public.waitlist_signups
set email = lower(btrim(email))
where email <> lower(btrim(email));

alter table public.waitlist_signups
  drop constraint if exists waitlist_signups_email_key;

create unique index waitlist_signups_email_normalized_key
  on public.waitlist_signups (lower(email));

alter table public.waitlist_signups
  add constraint waitlist_signups_email_normalized_check
  check (email = lower(btrim(email)));

alter table public.waitlist_signups
  add column consent_version text not null default 'v1'
    check (char_length(btrim(consent_version)) > 0),
  add column confirm_token_expires_at timestamptz;

-- Existing unconfirmed rows with a token get the same 24-hour lifetime.
update public.waitlist_signups
set confirm_token_expires_at = created_at + interval '24 hours'
where confirm_token_hash is not null
  and confirm_token_expires_at is null;

alter table public.waitlist_signups
  add constraint waitlist_signups_confirm_pair_check
  check (
    (confirm_token_hash is null)
      = (confirm_token_expires_at is null)
  );

-- Serializes attempts per IP hash, records one attempt, and reports whether
-- the caller is still within the 5-per-hour budget. Old attempt rows are
-- pruned after counting. The advisory lock makes concurrent attempts for the
-- same hash count deterministically.
create function public.record_waitlist_attempt(p_ip_hash text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  attempt_count integer;
begin
  if p_ip_hash is null or char_length(btrim(p_ip_hash)) = 0 then
    raise exception 'ip_hash must not be empty' using errcode = '22023';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_ip_hash, 0)
  );

  insert into public.waitlist_attempts (ip_hash)
  values (p_ip_hash);

  select count(*)::integer
  into attempt_count
  from public.waitlist_attempts
  where ip_hash = p_ip_hash
    and created_at > now() - interval '1 hour';

  delete from public.waitlist_attempts
  where created_at < now() - interval '24 hours';

  return attempt_count <= 5;
end;
$$;

revoke all on function public.record_waitlist_attempt(text)
  from public, anon, authenticated;
grant execute on function public.record_waitlist_attempt(text)
  to service_role;
