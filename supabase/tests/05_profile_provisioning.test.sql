begin;
create extension if not exists pgtap with schema extensions;

select plan(6);

-- Anonymous users get a default profile row provisioned server-side.
insert into auth.users (id, is_anonymous)
values ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', true);

select is(
  (
    select locale || '|' || plan || '|' || is_founding_member::text
    from public.profiles
    where id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'
  ),
  'en|free|false',
  'anonymous auth users receive a default profile'
);

-- A supported locale hint in sign-up metadata is applied.
insert into auth.users (id, raw_user_meta_data, is_anonymous)
values (
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
  '{"locale":"ar"}'::jsonb,
  true
);

select is(
  (
    select locale
    from public.profiles
    where id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'
  ),
  'ar',
  'profile locale uses the supported metadata hint'
);

-- Unknown locale values cannot bypass the profiles check constraint.
insert into auth.users (id, raw_user_meta_data, is_anonymous)
values (
  'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
  '{"locale":"fr"}'::jsonb,
  true
);

select is(
  (
    select locale
    from public.profiles
    where id = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc'
  ),
  'en',
  'unsupported metadata locale falls back to en'
);

select is(
  (
    select count(*)::int
    from public.profiles
    where id in (
      'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
      'cccccccc-cccc-4ccc-8ccc-cccccccccccc'
    )
  ),
  3,
  'each auth user receives exactly one profile'
);

-- Client roles cannot invoke the security definer trigger function directly.
set local role authenticated;
set local request.jwt.claims = '{"sub":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa","role":"authenticated","is_anonymous":true}';
set local request.jwt.claim.sub = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
set local request.jwt.claim.role = 'authenticated';

select throws_ok(
  'select public.handle_new_user()',
  '42501',
  null,
  'authenticated cannot execute the trigger function'
);

reset role;

set local role anon;

select throws_ok(
  'select public.handle_new_user()',
  '42501',
  null,
  'anon cannot execute the trigger function'
);

reset role;

select * from finish();
rollback;
