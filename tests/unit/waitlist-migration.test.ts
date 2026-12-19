import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = fileURLToPath(new URL("../..", import.meta.url));
const sql = readFileSync(
  path.join(root, "supabase/migrations/20261219000000_waitlist_hardening.sql"),
  "utf8",
);
const code = sql.replace(/--.*$/gm, "");

describe("waitlist hardening migration", () => {
  it("normalizes existing emails and fails loudly on collisions", () => {
    expect(code).toMatch(/raise exception 'waitlist_signups contains emails that collide/i);
    expect(code).toMatch(/group by lower\(btrim\(email\)\)/i);
    expect(code).toMatch(/update public\.waitlist_signups[\s\S]*set email = lower\(btrim\(email\)\)/i);
  });

  it("enforces normalized emails with a unique index and check", () => {
    expect(code).toMatch(/drop constraint if exists waitlist_signups_email_key/i);
    expect(code).toMatch(
      /create unique index waitlist_signups_email_normalized_key\s+on public\.waitlist_signups \(lower\(email\)\)/i,
    );
    expect(code).toMatch(/check \(email = lower\(btrim\(email\)\)\)/i);
  });

  it("adds consent version and paired token expiry columns", () => {
    expect(code).toMatch(/consent_version text not null default 'v1'/i);
    expect(code).toMatch(/confirm_token_expires_at timestamptz/i);
    expect(code).toMatch(
      /\(confirm_token_hash is null\)\s*=\s*\(confirm_token_expires_at is null\)/i,
    );
    expect(code).toMatch(
      /set confirm_token_expires_at = created_at \+ interval '24 hours'/i,
    );
  });

  it("defines an atomic, hardened per-IP attempt function", () => {
    expect(code).toMatch(
      /create function public\.record_waitlist_attempt\(p_ip_hash text\)\s+returns boolean/i,
    );
    expect(code).toMatch(/security definer/i);
    expect(code).toMatch(/set search_path = ''/i);
    expect(code).toMatch(/pg_advisory_xact_lock/i);
    expect(code).toMatch(/insert into public\.waitlist_attempts/i);
    expect(code).toMatch(/created_at > now\(\) - interval '1 hour'/i);
    expect(code).toMatch(/delete from public\.waitlist_attempts[\s\S]*interval '24 hours'/i);
    expect(code).toMatch(/return attempt_count <= 5/i);
    expect(code).toMatch(
      /revoke all on function public\.record_waitlist_attempt\(text\)\s+from public, anon, authenticated/i,
    );
    expect(code).toMatch(
      /grant execute on function public\.record_waitlist_attempt\(text\)\s+to service_role/i,
    );
  });
});
