begin;
create extension if not exists pgtap with schema extensions;

select plan(17);

insert into auth.users (id, email)
values
  ('11111111-1111-4111-8111-111111111111', 'a@example.com'),
  ('22222222-2222-4222-8222-222222222222', 'b@example.com');

insert into public.profiles (id, locale)
values
  ('11111111-1111-4111-8111-111111111111', 'en'),
  ('22222222-2222-4222-8222-222222222222', 'ar');

-- anon has no table privileges at all
set local role anon;

select throws_ok(
  'select * from public.profiles',
  '42501',
  null,
  'anon cannot select profiles'
);
select throws_ok(
  $$insert into public.profiles (id) values ('11111111-1111-4111-8111-111111111111')$$,
  '42501',
  null,
  'anon cannot insert profiles'
);
select throws_ok(
  $$update public.profiles set locale = 'ar'$$,
  '42501',
  null,
  'anon cannot update profiles'
);
select throws_ok(
  'delete from public.profiles',
  '42501',
  null,
  'anon cannot delete profiles'
);

-- authenticated user A
set local role authenticated;
set local request.jwt.claims = '{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated","is_anonymous":true}';
set local request.jwt.claim.sub = '11111111-1111-4111-8111-111111111111';
set local request.jwt.claim.role = 'authenticated';

select results_eq(
  'select id::text from public.profiles',
  array['11111111-1111-4111-8111-111111111111'],
  'user A sees only their own profile'
);
select is_empty(
  $$select 1 from public.profiles where id = '22222222-2222-4222-8222-222222222222'$$,
  'user A cannot select user B profile'
);
select is_empty(
  $$update public.profiles set locale = 'en' where id = '22222222-2222-4222-8222-222222222222' returning 1$$,
  'user A cannot update user B profile'
);
select results_eq(
  $$
    update public.profiles
    set locale = 'ar',
        timezone = 'Africa/Cairo',
        week_start = 'sat',
        weekend_days = array['fri', 'sat'],
        numeral_style = 'arabic_indic'
    where id = '11111111-1111-4111-8111-111111111111'
    returning locale || '|' || timezone || '|' || week_start || '|' ||
              array_to_string(weekend_days, ',') || '|' || numeral_style
  $$,
  array['ar|Africa/Cairo|sat|fri,sat|arabic_indic'],
  'user A can update the five allowed columns on their own profile'
);
select throws_ok(
  $$update public.profiles set plan = 'plus' where id = '11111111-1111-4111-8111-111111111111'$$,
  '42501',
  null,
  'authenticated cannot update plan'
);
select throws_ok(
  $$update public.profiles set is_founding_member = true where id = '11111111-1111-4111-8111-111111111111'$$,
  '42501',
  null,
  'authenticated cannot update is_founding_member'
);
select throws_ok(
  $$update public.profiles set id = '33333333-3333-4333-8333-333333333333' where id = '11111111-1111-4111-8111-111111111111'$$,
  '42501',
  null,
  'authenticated cannot update id'
);
select throws_ok(
  $$update public.profiles set created_at = now() where id = '11111111-1111-4111-8111-111111111111'$$,
  '42501',
  null,
  'authenticated cannot update created_at'
);
select throws_ok(
  $$insert into public.profiles (id) values ('11111111-1111-4111-8111-111111111111')$$,
  '42501',
  null,
  'authenticated cannot insert their own profile directly'
);
select throws_ok(
  $$insert into public.profiles (id) values ('22222222-2222-4222-8222-222222222222')$$,
  '42501',
  null,
  'authenticated cannot insert a row for another user'
);
select throws_ok(
  'delete from public.profiles',
  '42501',
  null,
  'authenticated cannot delete profiles'
);
select results_eq(
  $$
    select locale || '|' || timezone || '|' || week_start || '|' ||
           array_to_string(weekend_days, ',') || '|' || numeral_style
    from public.profiles
    where id = '11111111-1111-4111-8111-111111111111'
  $$,
  array['ar|Africa/Cairo|sat|fri,sat|arabic_indic'],
  'denied operations left the owner profile intact'
);

reset role;

select results_eq(
  $$select locale from public.profiles where id = '22222222-2222-4222-8222-222222222222'$$,
  array['ar'],
  'denied cross-user update left user B profile intact'
);

select * from finish();
rollback;
