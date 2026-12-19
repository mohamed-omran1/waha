import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = fileURLToPath(new URL("../..", import.meta.url));
const sql = readFileSync(
  path.join(root, "supabase/migrations/20261219010000_webhook_events.sql"),
  "utf8",
);
const code = sql.replace(/--.*$/gm, "");

describe("webhook_events migration", () => {
  it("stores only hashed event identity and payload values", () => {
    expect(code).toMatch(/create table public\.webhook_events/i);
    expect(code).toMatch(/event_id_hash text not null unique/i);
    expect(code).toMatch(/event_id_hash ~ '\^\[0-9a-f\]\{64\}\$'/i);
    expect(code).toMatch(/payload_hash text not null/i);
    expect(code).toMatch(/payload_hash ~ '\^\[0-9a-f\]\{64\}\$'/i);
    expect(code).toMatch(/event_type text not null/i);
    expect(code).toMatch(/received_at timestamptz not null default now\(\)/i);

    for (const forbidden of [
      /\braw_body\b/i,
      /\bpayload\s+(?:json|jsonb|text)\b/i,
      /\bevent_id\s+text\b/i,
      /\bsignature\b/i,
      /\bemail\b/i,
      /\bcustomer\b/i,
      /\bsecret\b/i,
    ]) {
      expect(code).not.toMatch(forbidden);
    }
  });

  it("enables RLS and restricts every operation to service_role", () => {
    expect(code).toMatch(/alter table public\.webhook_events enable row level security/i);
    expect(code).toMatch(
      /revoke all on table public\.webhook_events from public, anon, authenticated/i,
    );
    expect(code).toMatch(/grant all on table public\.webhook_events to service_role/i);
    expect(code).not.toMatch(/create policy/i);
    expect(code).not.toMatch(
      /grant[^;]*on table public\.webhook_events to (?:anon|authenticated|public)/i,
    );
  });
});
