begin;
create extension if not exists pgtap with schema extensions;

select plan(5);

select has_table('public', 'profiles', 'profiles table exists');
select has_table('public', 'waitlist_signups', 'waitlist_signups table exists');
select has_table('public', 'waitlist_attempts', 'waitlist_attempts table exists');
select has_table('public', 'webhook_events', 'webhook_events table exists');

select is_empty(
  $$
    select c.relname
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relkind = 'r'
      and c.relrowsecurity = false
  $$,
  'every table in public has row level security enabled'
);

select * from finish();
rollback;
