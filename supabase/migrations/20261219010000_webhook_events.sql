-- Webhook receipts are server-only audit/idempotency records.
-- No raw payload, signature, secret, customer data, or Paddle event id is
-- stored: the event id and raw body are only persisted as SHA-256 hex hashes.

create table public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  event_id_hash text not null unique
    check (event_id_hash ~ '^[0-9a-f]{64}$'),
  event_type text not null
    check (
      char_length(event_type) between 1 and 128
      and event_type = btrim(event_type)
    ),
  payload_hash text not null
    check (payload_hash ~ '^[0-9a-f]{64}$'),
  received_at timestamptz not null default now()
);

-- Supports future retention pruning of old receipts.
create index webhook_events_received_at_idx
  on public.webhook_events (received_at);

-- No client role may read, write, update, or delete webhook receipts. RLS is
-- enabled with no policies as defense in depth, and privileges are revoked so
-- denied client calls raise 42501.
alter table public.webhook_events enable row level security;

revoke all on table public.webhook_events from public, anon, authenticated;
grant all on table public.webhook_events to service_role;
