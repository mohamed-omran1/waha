begin;
create extension if not exists pgtap with schema extensions;

select plan(20);

-- Normalized emails, consent version, and paired token expiry.
select throws_ok(
  $$insert into public.waitlist_signups (email, locale, consent_at)
    values ('Mixed@Example.com', 'en', now())$$,
  '23514',
  null,
  'rejects non-normalized emails'
);
select throws_ok(
  $$insert into public.waitlist_signups (email, locale, consent_at)
    values (' padded@example.com', 'en', now())$$,
  '23514',
  null,
  'rejects padded emails'
);
select lives_ok(
  $$insert into public.waitlist_signups (email, locale, consent_at)
    values ('person@example.com', 'en', now())$$,
  'accepts normalized emails'
);
select throws_ok(
  $$insert into public.waitlist_signups (email, locale, consent_at)
    values ('person@example.com', 'ar', now())$$,
  '23505',
  null,
  'enforces unique normalized emails'
);
select is(
  (select consent_version from public.waitlist_signups where email = 'person@example.com'),
  'v1',
  'defaults consent_version to v1'
);
select throws_ok(
  $$insert into public.waitlist_signups
      (email, locale, consent_at, confirm_token_hash)
    values ('missing-expiry@example.com', 'en', now(), 'hash')$$,
  '23514',
  null,
  'requires expiry when token hash is set'
);
select throws_ok(
  $$insert into public.waitlist_signups
      (email, locale, consent_at, confirm_token_expires_at)
    values ('missing-hash@example.com', 'en', now(), now() + interval '1 day')$$,
  '23514',
  null,
  'requires token hash when expiry is set'
);
select lives_ok(
  $$insert into public.waitlist_signups
      (email, locale, consent_at, confirm_token_hash, confirm_token_expires_at)
    values ('valid-token@example.com', 'en', now(), 'valid-hash', now() + interval '1 day')$$,
  'accepts paired token hash and expiry'
);

-- Atomic per-IP attempt counter callable only by service_role.
set local role service_role;

select throws_ok(
  $$select public.record_waitlist_attempt('')$$,
  '22023',
  null,
  'rejects an empty ip hash'
);
select ok(
  public.record_waitlist_attempt('ip-one'),
  'allows attempt 1 within the hourly budget'
);
select ok(
  public.record_waitlist_attempt('ip-one'),
  'allows attempt 2 within the hourly budget'
);
select ok(
  public.record_waitlist_attempt('ip-one'),
  'allows attempt 3 within the hourly budget'
);
select ok(
  public.record_waitlist_attempt('ip-one'),
  'allows attempt 4 within the hourly budget'
);
select ok(
  public.record_waitlist_attempt('ip-one'),
  'allows attempt 5 within the hourly budget'
);
select is(
  public.record_waitlist_attempt('ip-one'),
  false,
  'blocks attempt 6 within the hourly budget'
);
select ok(
  public.record_waitlist_attempt('ip-two'),
  'tracks the hourly budget per ip hash'
);

insert into public.waitlist_attempts (ip_hash, created_at)
values ('stale-ip', now() - interval '25 hours');

select ok(
  public.record_waitlist_attempt('stale-ip'),
  'counts only attempts inside the last hour'
);
select is(
  (select count(*)::int from public.waitlist_attempts where ip_hash = 'stale-ip'),
  1,
  'prunes attempt rows older than 24 hours'
);

set local role anon;

select throws_ok(
  $$select public.record_waitlist_attempt('anon-ip')$$,
  '42501',
  null,
  'anon cannot execute record_waitlist_attempt'
);

set local role authenticated;

select throws_ok(
  $$select public.record_waitlist_attempt('user-ip')$$,
  '42501',
  null,
  'authenticated cannot execute record_waitlist_attempt'
);

select * from finish();
rollback;
