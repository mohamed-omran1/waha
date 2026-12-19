# Payments — Paddle sandbox webhook (Phase 0)

Phase 0 ships **sandbox-only webhook verification and hash-only receipt storage**.
There is no checkout, subscription mutation, entitlement grant, or live payment
path yet. Phase 1 stays free; Phase 2 entitlements remain a separate build.

## Configuration

Paddle variables are server-only and must never be prefixed with `NEXT_PUBLIC_`:

| Variable                | Required for webhook | Purpose                                                                                  |
| ----------------------- | -------------------- | ---------------------------------------------------------------------------------------- |
| `PADDLE_ENV`            | Yes                  | Must be exactly `sandbox`. Anything else (including `production` or `live`) is rejected. |
| `PADDLE_API_KEY`        | Yes                  | Sandbox server API key; validated as part of fail-closed configuration.                  |
| `PADDLE_WEBHOOK_SECRET` | Yes                  | Notification setting secret used for HMAC-SHA-256 verification.                          |
| `PADDLE_CLIENT_TOKEN`   | No (reserved)        | Reserved for future checkout work; not used or exposed by the webhook.                   |

If `PADDLE_ENV` is not `sandbox`, or either required key is missing/blank, the
endpoint fails closed with **503** before reading or trusting the request. The
missing Supabase service-role storage configuration is also fail-closed with
503 after signature verification. `.env.example` lists only empty placeholders;
never commit real credentials.

## Endpoint

`POST /api/webhooks/paddle`

The route reads `await request.text()` and verifies the raw bytes before any
JSON parsing:

1. Parse `Paddle-Signature: ts=<unix seconds>;h1=<hex>` (multiple `h1` values
   are supported for future secret rotation; unknown, duplicate, or malformed
   fields fail closed).
2. Reject timestamps outside ±5 seconds (`PADDLE_SIGNATURE_TOLERANCE_SECONDS`).
3. Reject bodies over 1 MiB.
4. Compute HMAC-SHA-256 over `${ts}:${rawBody}` with
   `PADDLE_WEBHOOK_SECRET` and compare against each `h1` with
   `crypto.timingSafeEqual`.
5. Only after the HMAC passes, parse the event identity JSON (`event_id` and
   `event_type`). All other payload data is discarded.
6. Record a hash-only receipt and respond.

Responses:

| Status | Meaning                                                                                                                           |
| ------ | --------------------------------------------------------------------------------------------------------------------------------- |
| `200`  | Verified and recorded, or an idempotent duplicate delivery (`{ ok: true, duplicate: false \| true }`).                            |
| `400`  | Missing/malformed signature header, invalid JSON, or missing event identity.                                                      |
| `401`  | Signature mismatch (including tampered body).                                                                                     |
| `408`  | Signature timestamp outside the replay tolerance window.                                                                          |
| `413`  | Body exceeds 1 MiB.                                                                                                               |
| `500`  | Verified event could not be recorded because storage failed.                                                                      |
| `503`  | Sandbox configuration incomplete (`PADDLE_ENV`, `PADDLE_API_KEY`, `PADDLE_WEBHOOK_SECRET`, or service-role storage keys missing). |

All responses send `Cache-Control: private, no-store`.

## Storage: `public.webhook_events`

Migration: `supabase/migrations/20261219010000_webhook_events.sql`

Webhook receipts never contain raw payloads, signatures, secrets, customer
data, or raw event IDs:

- `event_id_hash` — SHA-256 hex of `event_id`; `unique` makes duplicate
  deliveries idempotent.
- `payload_hash` — SHA-256 hex of the exact raw request body.
- `event_type` — non-sensitive Paddle event name for operational visibility.
- `received_at` — receipt timestamp.
- `id` — internal UUID primary key.

Both hash columns enforce `^[0-9a-f]{64}$` with check constraints. An
`event_id_hash` unique-violation (`23505`) is acknowledged as a duplicate
without inserting another row.

**RLS / privileges:** RLS is enabled with **no policies**, and all privileges
are revoked from `public`, `anon`, and `authenticated`. Only `service_role` can
insert, read, update, or delete rows. Client calls fail with `42501`; pgTAP
coverage lives in `supabase/tests/07_webhook_events_rls.test.sql`.

## Tests

- Unit (no network): `tests/unit/paddle.test.ts` and
  `tests/unit/webhook-events-migration.test.ts`.
- pgTAP RLS/integrity: `supabase/tests/07_webhook_events_rls.test.sql` and
  `supabase/tests/01_rls_enabled.test.sql`.
- Integration (local Supabase): `tests/integration/paddle-webhook.test.ts`
  exercises the real route handler against local Supabase, including
  duplicate delivery and tampered-body rejection.

Local run after mapping `supabase status -o env` values:

```bash
supabase start
supabase test db
NEXT_PUBLIC_SUPABASE_URL="$API_URL" \
NEXT_PUBLIC_SUPABASE_ANON_KEY="$ANON_KEY" \
SUPABASE_SERVICE_ROLE_KEY="$SERVICE_ROLE_KEY" \
npm run test:integration
```

The integration test sets temporary sandbox Paddle values itself; no real
Paddle credentials are needed or committed.

## Security notes and follow-ups

- No raw webhook payload is logged or persisted; error logs contain only generic
  messages.
- The webhook secret and API key stay server-side (`server-only` module).
- Production/live Paddle mode stays blocked until founder approval and the
  Phase 2 entitlement design.
- Future Phase 2 work: process verified event types into entitlements, dedupe
  against stored `event_id_hash`, and keep the same fail-closed sandbox gate
  until live payments are explicitly approved.
