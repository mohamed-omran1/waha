begin;
create extension if not exists pgtap with schema extensions;

select plan(20);

-- anon is denied every operation on both waitlist tables
set local role anon;

select throws_ok(
  'select * from public.waitlist_signups',
  '42501',
  null,
  'anon cannot select waitlist_signups'
);
select throws_ok(
  $$insert into public.waitlist_signups (email, locale, consent_at)
    values ('anon@example.com', 'en', now())$$,
  '42501',
  null,
  'anon cannot insert waitlist_signups'
);
select throws_ok(
  $$update public.waitlist_signups set locale = 'ar'$$,
  '42501',
  null,
  'anon cannot update waitlist_signups'
);
select throws_ok(
  'delete from public.waitlist_signups',
  '42501',
  null,
  'anon cannot delete waitlist_signups'
);
select throws_ok(
  'select * from public.waitlist_attempts',
  '42501',
  null,
  'anon cannot select waitlist_attempts'
);
select throws_ok(
  $$insert into public.waitlist_attempts (ip_hash) values ('anon-hash')$$,
  '42501',
  null,
  'anon cannot insert waitlist_attempts'
);
select throws_ok(
  $$update public.waitlist_attempts set ip_hash = 'changed'$$,
  '42501',
  null,
  'anon cannot update waitlist_attempts'
);
select throws_ok(
  'delete from public.waitlist_attempts',
  '42501',
  null,
  'anon cannot delete waitlist_attempts'
);

-- authenticated is denied every operation on both waitlist tables
set local role authenticated;
set local request.jwt.claims = '{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated","is_anonymous":true}';
set local request.jwt.claim.sub = '11111111-1111-4111-8111-111111111111';
set local request.jwt.claim.role = 'authenticated';

select throws_ok(
  'select * from public.waitlist_signups',
  '42501',
  null,
  'authenticated cannot select waitlist_signups'
);
select throws_ok(
  $$insert into public.waitlist_signups (email, locale, consent_at)
    values ('user@example.com', 'en', now())$$,
  '42501',
  null,
  'authenticated cannot insert waitlist_signups'
);
select throws_ok(
  $$update public.waitlist_signups set locale = 'ar'$$,
  '42501',
  null,
  'authenticated cannot update waitlist_signups'
);
select throws_ok(
  'delete from public.waitlist_signups',
  '42501',
  null,
  'authenticated cannot delete waitlist_signups'
);
select throws_ok(
  'select * from public.waitlist_attempts',
  '42501',
  null,
  'authenticated cannot select waitlist_attempts'
);
select throws_ok(
  $$insert into public.waitlist_attempts (ip_hash) values ('user-hash')$$,
  '42501',
  null,
  'authenticated cannot insert waitlist_attempts'
);
select throws_ok(
  $$update public.waitlist_attempts set ip_hash = 'changed'$$,
  '42501',
  null,
  'authenticated cannot update waitlist_attempts'
);
select throws_ok(
  'delete from public.waitlist_attempts',
  '42501',
  null,
  'authenticated cannot delete waitlist_attempts'
);

-- service role owns waitlist access
set local role service_role;

select lives_ok(
  $$insert into public.waitlist_signups (email, locale, consent_at)
    values ('service@example.com', 'en', now())$$,
  'service_role can insert waitlist_signups'
);
select lives_ok(
  $$insert into public.waitlist_attempts (ip_hash) values ('service-hash')$$,
  'service_role can insert waitlist_attempts'
);
select results_eq(
  'select count(*) from public.waitlist_signups',
  array[1::bigint],
  'service_role can read waitlist_signups'
);
select results_eq(
  'select count(*) from public.waitlist_attempts',
  array[1::bigint],
  'service_role can read waitlist_attempts'
);

select * from finish();
rollback;
