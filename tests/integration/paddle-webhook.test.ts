import { createHash, createHmac, randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/webhooks/paddle/route";

const PADDLE_SECRET = "ntfset_integration_test_secret";

function requireEnv(name: "NEXT_PUBLIC_SUPABASE_URL" | "SUPABASE_SERVICE_ROLE_KEY"): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Integration tests require ${name}. ` +
        "Start local Supabase and map it from `supabase status -o env`.",
    );
  }
  return value;
}

const supabaseUrl = requireEnv("NEXT_PUBLIC_SUPABASE_URL");
const serviceRoleKey = requireEnv("SUPABASE_SERVICE_ROLE_KEY");

const admin = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});

const createdHashes = new Set<string>();

function sign(rawBody: string, timestampSeconds: number, secret = PADDLE_SECRET): string {
  const h1 = createHmac("sha256", secret)
    .update(`${timestampSeconds}:${rawBody}`, "utf8")
    .digest("hex");
  return `ts=${timestampSeconds};h1=${h1}`;
}

function webhookRequest(rawBody: string, signatureHeader?: string): Request {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (signatureHeader !== undefined) {
    headers["Paddle-Signature"] = signatureHeader;
  }
  return new Request("http://localhost/api/webhooks/paddle", {
    method: "POST",
    headers,
    body: rawBody,
  });
}

const originalEnv = {
  PADDLE_ENV: process.env.PADDLE_ENV,
  PADDLE_API_KEY: process.env.PADDLE_API_KEY,
  PADDLE_WEBHOOK_SECRET: process.env.PADDLE_WEBHOOK_SECRET,
};

beforeAll(() => {
  process.env.PADDLE_ENV = "sandbox";
  process.env.PADDLE_API_KEY = "pdl_sdbx_apikey_integration";
  process.env.PADDLE_WEBHOOK_SECRET = PADDLE_SECRET;
});

afterAll(() => {
  for (const [key, value] of Object.entries(originalEnv)) {
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
});

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(async () => {
  vi.restoreAllMocks();
  if (createdHashes.size > 0) {
    await admin
      .from("webhook_events")
      .delete()
      .in("event_id_hash", [...createdHashes]);
    createdHashes.clear();
  }
});

describe("Paddle sandbox webhook verification (local Supabase)", () => {
  it("verifies the raw body and stores only hash-only receipts", async () => {
    const eventId = `evt_${randomUUID()}`;
    const eventIdHash = createHash("sha256").update(eventId, "utf8").digest("hex");
    createdHashes.add(eventIdHash);

    const rawBody = JSON.stringify({
      event_id: eventId,
      event_type: "subscription.activated",
      data: {
        id: "sub_01integration",
        customer_email: "private-customer@example.com",
      },
    });
    const payloadHash = createHash("sha256").update(rawBody, "utf8").digest("hex");

    const response = await POST(
      webhookRequest(rawBody, sign(rawBody, Math.floor(Date.now() / 1000))),
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ ok: true, duplicate: false });

    const { data: rows, error } = await admin
      .from("webhook_events")
      .select("*")
      .eq("event_id_hash", eventIdHash);
    expect(error).toBeNull();
    expect(rows).toHaveLength(1);

    const row = rows![0]!;
    expect(Object.keys(row).sort()).toEqual(
      ["event_id_hash", "event_type", "id", "payload_hash", "received_at"].sort(),
    );
    expect(row).toMatchObject({
      event_id_hash: eventIdHash,
      event_type: "subscription.activated",
      payload_hash: payloadHash,
    });
    const stored = JSON.stringify(row);
    expect(stored).not.toContain(eventId);
    expect(stored).not.toContain("private-customer@example.com");
    expect(stored).not.toContain(rawBody);
    expect(stored).not.toContain(PADDLE_SECRET);
  });

  it("acknowledges duplicate deliveries once without storing another row", async () => {
    const eventId = `evt_${randomUUID()}`;
    const eventIdHash = createHash("sha256").update(eventId, "utf8").digest("hex");
    createdHashes.add(eventIdHash);

    const rawBody = JSON.stringify({
      event_id: eventId,
      event_type: "transaction.completed",
      data: { id: "txn_01integration" },
    });
    const timestamp = Math.floor(Date.now() / 1000);

    const first = await POST(webhookRequest(rawBody, sign(rawBody, timestamp)));
    expect(first.status).toBe(200);
    await expect(first.json()).resolves.toEqual({ ok: true, duplicate: false });

    const second = await POST(webhookRequest(rawBody, sign(rawBody, timestamp)));
    expect(second.status).toBe(200);
    await expect(second.json()).resolves.toEqual({ ok: true, duplicate: true });

    const { data: rows, error } = await admin
      .from("webhook_events")
      .select("event_id_hash")
      .eq("event_id_hash", eventIdHash);
    expect(error).toBeNull();
    expect(rows).toHaveLength(1);
  });

  it("rejects a tampered body before storing anything", async () => {
    const eventId = `evt_${randomUUID()}`;
    const eventIdHash = createHash("sha256").update(eventId, "utf8").digest("hex");
    createdHashes.add(eventIdHash);

    const originalBody = JSON.stringify({
      event_id: eventId,
      event_type: "subscription.updated",
      data: { status: "active" },
    });
    const tamperedBody = JSON.stringify({
      event_id: eventId,
      event_type: "subscription.updated",
      data: { status: "trialing" },
    });

    const response = await POST(
      webhookRequest(tamperedBody, sign(originalBody, Math.floor(Date.now() / 1000))),
    );

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toEqual({ error: "signature_mismatch" });

    const { data, error } = await admin
      .from("webhook_events")
      .select("id")
      .eq("event_id_hash", eventIdHash);
    expect(error).toBeNull();
    expect(data).toEqual([]);
  });

  it("rejects non-sandbox environments with 503 and stores nothing", async () => {
    process.env.PADDLE_ENV = "production";
    const eventId = `evt_${randomUUID()}`;
    const eventIdHash = createHash("sha256").update(eventId, "utf8").digest("hex");
    createdHashes.add(eventIdHash);

    const rawBody = JSON.stringify({
      event_id: eventId,
      event_type: "subscription.activated",
    });
    const response = await POST(
      webhookRequest(rawBody, sign(rawBody, Math.floor(Date.now() / 1000))),
    );

    expect(response.status).toBe(503);
    const { data, error } = await admin
      .from("webhook_events")
      .select("id")
      .eq("event_id_hash", eventIdHash);
    expect(error).toBeNull();
    expect(data).toEqual([]);
    process.env.PADDLE_ENV = "sandbox";
  });
});
