begin;
create extension if not exists pgtap with schema extensions;

select plan(26);

select has_table('public', 'webhook_events', 'webhook_events table exists');
select has_column('public', 'webhook_events', 'event_id_hash', 'stores hashed event ids');
select has_column('public', 'webhook_events', 'payload_hash', 'stores hashed payloads');
select has_column('public', 'webhook_events', 'event_type', 'stores non-sensitive event type');
select has_column('public', 'webhook_events', 'received_at', 'stores receipt time');
select hasnt_column('public', 'webhook_events', 'payload', 'does not store raw payload');
select hasnt_column('public', 'webhook_events', 'raw_body', 'does not store raw body');
select hasnt_column('public', 'webhook_events', 'event_id', 'does not store raw event id');
select hasnt_column('public', 'webhook_events', 'signature', 'does not store signature');

-- anon is denied every operation on webhook_events
set local role anon;

select throws_ok(
  'select * from public.webhook_events',
  '42501',
  null,
  'anon cannot select webhook_events'
);
select throws_ok(
  $$insert into public.webhook_events (event_id_hash, event_type, payload_hash)
    values (repeat('a', 64), 'subscription.created', repeat('b', 64))$$,
  '42501',
  null,
  'anon cannot insert webhook_events'
);
select throws_ok(
  $$update public.webhook_events set event_type = 'changed'$$,
  '42501',
  null,
  'anon cannot update webhook_events'
);
select throws_ok(
  'delete from public.webhook_events',
  '42501',
  null,
  'anon cannot delete webhook_events'
);

-- authenticated is denied every operation on webhook_events
set local role authenticated;
set local request.jwt.claims = '{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated","is_anonymous":true}';
set local request.jwt.claim.sub = '11111111-1111-4111-8111-111111111111';
set local request.jwt.claim.role = 'authenticated';

select throws_ok(
  'select * from public.webhook_events',
  '42501',
  null,
  'authenticated cannot select webhook_events'
);
select throws_ok(
  $$insert into public.webhook_events (event_id_hash, event_type, payload_hash)
    values (repeat('a', 64), 'subscription.created', repeat('b', 64))$$,
  '42501',
  null,
  'authenticated cannot insert webhook_events'
);
select throws_ok(
  $$update public.webhook_events set event_type = 'changed'$$,
  '42501',
  null,
  'authenticated cannot update webhook_events'
);
select throws_ok(
  'delete from public.webhook_events',
  '42501',
  null,
  'authenticated cannot delete webhook_events'
);

-- service_role can record hash-only receipts, with integrity constraints
set local role service_role;

select lives_ok(
  $$insert into public.webhook_events (event_id_hash, event_type, payload_hash)
    values (repeat('a', 64), 'subscription.activated', repeat('b', 64))$$,
  'service_role can insert valid hash-only webhook_events'
);
select results_eq(
  'select count(*) from public.webhook_events',
  array[1::bigint],
  'service_role can read webhook_events'
);
select throws_ok(
  $$insert into public.webhook_events (event_id_hash, event_type, payload_hash)
    values ('evt_raw_identifier', 'subscription.updated', repeat('c', 64))$$,
  '23514',
  null,
  'rejects a non-hash event_id_hash'
);
select throws_ok(
  $$insert into public.webhook_events (event_id_hash, event_type, payload_hash)
    values (repeat('d', 64), 'subscription.updated', '{"email":"person@example.com"}')$$,
  '23514',
  null,
  'rejects a non-hash payload_hash'
);
select throws_ok(
  $$insert into public.webhook_events (event_id_hash, event_type, payload_hash)
    values (repeat('e', 64), '', repeat('f', 64))$$,
  '23514',
  null,
  'rejects an empty event_type'
);
select throws_ok(
  $$insert into public.webhook_events (event_id_hash, event_type, payload_hash)
    values (repeat('f', 64), ' subscription.updated ', repeat('a', 64))$$,
  '23514',
  null,
  'rejects a padded event_type'
);
select throws_ok(
  $$insert into public.webhook_events (event_id_hash, event_type, payload_hash)
    values (repeat('a', 64), 'subscription.updated', repeat('c', 64))$$,
  '23505',
  null,
  'enforces unique event_id_hash for idempotency'
);
select lives_ok(
  $$insert into public.webhook_events (event_id_hash, event_type, payload_hash)
    values (repeat('1', 64), 'transaction.completed', repeat('2', 64))$$,
  'service_role can insert a distinct event receipt'
);
select results_eq(
  'select count(*) from public.webhook_events',
  array[2::bigint],
  'distinct webhook receipts are stored'
);

select * from finish();
rollback;
