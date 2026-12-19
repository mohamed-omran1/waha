import { createHash, createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  PADDLE_MAX_BODY_BYTES,
  PADDLE_SIGNATURE_TOLERANCE_SECONDS,
  getPaddleSandboxConfig,
  hashPaddleEventId,
  hashPaddlePayload,
  parsePaddleEventPayload,
  verifyPaddleSignature,
} from "@/features/payments/paddle";

const SECRET = "ntfset_test_webhook_secret";

function sign(rawBody: string, timestampSeconds: number, secret = SECRET): string {
  const signature = createHmac("sha256", secret)
    .update(`${timestampSeconds}:${rawBody}`, "utf8")
    .digest("hex");
  return `ts=${timestampSeconds};h1=${signature}`;
}

describe("Paddle sandbox configuration", () => {
  it("allows only explicit sandbox mode with all server keys", () => {
    expect(
      getPaddleSandboxConfig({
        PADDLE_ENV: "sandbox",
        PADDLE_API_KEY: "pdl_sdbx_apikey_test",
        PADDLE_WEBHOOK_SECRET: SECRET,
      }),
    ).toEqual({
      environment: "sandbox",
      apiKey: "pdl_sdbx_apikey_test",
      webhookSecret: SECRET,
    });
  });

  it.each([
    [
      "production environment",
      { PADDLE_ENV: "production", PADDLE_API_KEY: "key", PADDLE_WEBHOOK_SECRET: SECRET },
    ],
    [
      "live environment",
      { PADDLE_ENV: "live", PADDLE_API_KEY: "key", PADDLE_WEBHOOK_SECRET: SECRET },
    ],
    ["empty environment", { PADDLE_ENV: "", PADDLE_API_KEY: "key", PADDLE_WEBHOOK_SECRET: SECRET }],
    ["missing environment", { PADDLE_API_KEY: "key", PADDLE_WEBHOOK_SECRET: SECRET }],
    ["missing API key", { PADDLE_ENV: "sandbox", PADDLE_WEBHOOK_SECRET: SECRET }],
    ["missing webhook secret", { PADDLE_ENV: "sandbox", PADDLE_API_KEY: "key" }],
    ["blank keys", { PADDLE_ENV: "sandbox", PADDLE_API_KEY: "  ", PADDLE_WEBHOOK_SECRET: "  " }],
  ])("fails closed for %s", (_label, env) => {
    expect(getPaddleSandboxConfig(env)).toBeNull();
  });
});

describe("Paddle signature verification", () => {
  const rawBody = '{"event_id":"evt_01","event_type":"subscription.activated"}';
  const nowMs = 1_700_000_000_000;
  const nowSeconds = Math.floor(nowMs / 1000);

  it("accepts a valid raw-body HMAC signature", () => {
    expect(
      verifyPaddleSignature({
        rawBody,
        signatureHeader: sign(rawBody, nowSeconds),
        webhookSecret: SECRET,
        nowMs,
      }),
    ).toEqual({ ok: true });
  });

  it("accepts a matching signature among multiple h1 values", () => {
    const valid = sign(rawBody, nowSeconds);
    const [tsPart, h1Part] = valid.split(";");
    const rotatedHeader = `${tsPart};h1=${"0".repeat(64)};${h1Part}`;

    expect(
      verifyPaddleSignature({
        rawBody,
        signatureHeader: rotatedHeader,
        webhookSecret: SECRET,
        nowMs,
      }),
    ).toEqual({ ok: true });
  });

  it("binds the signature to the exact raw body bytes", () => {
    const header = sign(rawBody, nowSeconds);
    const reformattedBody = JSON.stringify(JSON.parse(rawBody), null, 2);

    expect(
      verifyPaddleSignature({
        rawBody: reformattedBody,
        signatureHeader: header,
        webhookSecret: SECRET,
        nowMs,
      }),
    ).toEqual({ ok: false, reason: "signature_mismatch" });
  });

  it("rejects a signature made with a different secret", () => {
    expect(
      verifyPaddleSignature({
        rawBody,
        signatureHeader: sign(rawBody, nowSeconds, "wrong-secret"),
        webhookSecret: SECRET,
        nowMs,
      }),
    ).toEqual({ ok: false, reason: "signature_mismatch" });
  });

  it("accepts timestamps within the tolerance window", () => {
    const header = sign(rawBody, nowSeconds);
    const boundaryMs = nowSeconds * 1000 + PADDLE_SIGNATURE_TOLERANCE_SECONDS * 1000;

    expect(
      verifyPaddleSignature({
        rawBody,
        signatureHeader: header,
        webhookSecret: SECRET,
        nowMs: boundaryMs,
      }),
    ).toEqual({ ok: true });
  });

  it.each([
    ["older than tolerance", -PADDLE_SIGNATURE_TOLERANCE_SECONDS * 1000 - 1],
    ["far in the future", PADDLE_SIGNATURE_TOLERANCE_SECONDS * 1000 + 1],
  ])("rejects a timestamp %s", (_label, offsetMs) => {
    expect(
      verifyPaddleSignature({
        rawBody,
        signatureHeader: sign(rawBody, nowSeconds),
        webhookSecret: SECRET,
        nowMs: nowSeconds * 1000 + offsetMs,
      }),
    ).toEqual({ ok: false, reason: "signature_expired" });
  });

  it.each([
    ["missing header", null],
    ["empty header", ""],
    ["no h1", `ts=${nowSeconds}`],
    ["no ts", `h1=${"a".repeat(64)}`],
    ["duplicate ts", `ts=${nowSeconds};ts=${nowSeconds};h1=${"a".repeat(64)}`],
    ["non-hex h1", `ts=${nowSeconds};h1=not-hex`],
    ["short h1", `ts=${nowSeconds};h1=${"a".repeat(63)}`],
    ["non-numeric ts", `ts=soon;h1=${"a".repeat(64)}`],
    ["unknown field", `${sign(rawBody, nowSeconds)};v1=abc`],
    ["empty field", `${sign(rawBody, nowSeconds)};`],
  ])("rejects malformed header: %s", (_label, signatureHeader) => {
    expect(
      verifyPaddleSignature({
        rawBody,
        signatureHeader,
        webhookSecret: SECRET,
        nowMs,
      }),
    ).toEqual({ ok: false, reason: "malformed_signature" });
  });

  it("rejects every signature when no secret is present", () => {
    expect(
      verifyPaddleSignature({
        rawBody,
        signatureHeader: sign(rawBody, nowSeconds, ""),
        webhookSecret: "",
        nowMs,
      }),
    ).toEqual({ ok: false, reason: "signature_mismatch" });
  });
});

describe("Paddle event identity parsing and hashing", () => {
  it("extracts only the non-sensitive event identity", () => {
    expect(
      parsePaddleEventPayload(
        JSON.stringify({
          event_id: "evt_01hxyz",
          event_type: "subscription.activated",
          data: { customer_email: "person@example.com" },
        }),
      ),
    ).toEqual({ event_id: "evt_01hxyz", event_type: "subscription.activated" });
  });

  it.each([
    ["malformed JSON", "{"],
    ["a JSON array", "[]"],
    ["JSON null", "null"],
    ["missing event_id", JSON.stringify({ event_type: "subscription.activated" })],
    ["missing event_type", JSON.stringify({ event_id: "evt_01" })],
    ["empty event_id", JSON.stringify({ event_id: "", event_type: "subscription.activated" })],
    [
      "whitespace event_id",
      JSON.stringify({ event_id: " evt_01", event_type: "subscription.activated" }),
    ],
    ["invalid event_type", JSON.stringify({ event_id: "evt_01", event_type: "activated" })],
  ])("rejects %s", (_label, rawBody) => {
    expect(parsePaddleEventPayload(rawBody)).toBeNull();
  });

  it("stores only deterministic SHA-256 hex hashes", () => {
    const rawBody = '{"event_id":"evt_secret_customer","data":{"email":"person@example.com"}}';
    const payloadHash = hashPaddlePayload(rawBody);
    const eventIdHash = hashPaddleEventId("evt_secret_customer");

    expect(payloadHash).toMatch(/^[0-9a-f]{64}$/);
    expect(eventIdHash).toMatch(/^[0-9a-f]{64}$/);
    expect(payloadHash).toBe(createHash("sha256").update(rawBody, "utf8").digest("hex"));
    expect(eventIdHash).toBe(
      createHash("sha256").update("evt_secret_customer", "utf8").digest("hex"),
    );
    expect(payloadHash).not.toContain("evt_secret_customer");
    expect(payloadHash).not.toContain("person@example.com");
    expect(eventIdHash).not.toContain("evt_secret_customer");
  });

  it("keeps the body size bound exported for the route", () => {
    expect(PADDLE_MAX_BODY_BYTES).toBe(1024 * 1024);
  });
});

describe("Paddle webhook route", () => {
  const originalEnv = {
    PADDLE_ENV: process.env.PADDLE_ENV,
    PADDLE_API_KEY: process.env.PADDLE_API_KEY,
    PADDLE_WEBHOOK_SECRET: process.env.PADDLE_WEBHOOK_SECRET,
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  };

  beforeEach(() => {
    delete process.env.PADDLE_ENV;
    delete process.env.PADDLE_API_KEY;
    delete process.env.PADDLE_WEBHOOK_SECRET;
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
  });

  function enableSandbox() {
    process.env.PADDLE_ENV = "sandbox";
    process.env.PADDLE_API_KEY = "pdl_sdbx_apikey_test";
    process.env.PADDLE_WEBHOOK_SECRET = SECRET;
  }

  function request(rawBody: string, signatureHeader?: string): Request {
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

  function signedRequest(rawBody: string, nowSeconds = Math.floor(Date.now() / 1000)) {
    return request(rawBody, sign(rawBody, nowSeconds));
  }

  it.each([
    [
      "wrong environment",
      { PADDLE_ENV: "production", PADDLE_API_KEY: "key", PADDLE_WEBHOOK_SECRET: SECRET },
    ],
    ["missing environment", { PADDLE_API_KEY: "key", PADDLE_WEBHOOK_SECRET: SECRET }],
    ["missing API key", { PADDLE_ENV: "sandbox", PADDLE_WEBHOOK_SECRET: SECRET }],
    ["missing webhook secret", { PADDLE_ENV: "sandbox", PADDLE_API_KEY: "key" }],
  ])("fails closed with 503 for %s", async (_label, env) => {
    Object.assign(process.env, env);
    const { POST } = await import("@/app/api/webhooks/paddle/route");
    const response = await POST(
      request('{"event_id":"evt_01","event_type":"subscription.activated"}'),
    );

    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toEqual({ error: "paddle_webhook_unavailable" });
    expect(response.headers.get("cache-control")).toBe("private, no-store");
  });

  it("rejects a missing signature with 400", async () => {
    enableSandbox();
    const { POST } = await import("@/app/api/webhooks/paddle/route");
    const response = await POST(
      request('{"event_id":"evt_01","event_type":"subscription.activated"}'),
    );

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({ error: "malformed_signature" });
  });

  it("rejects a malformed signature header with 400", async () => {
    enableSandbox();
    const { POST } = await import("@/app/api/webhooks/paddle/route");
    const response = await POST(request("{}", `ts=${Math.floor(Date.now() / 1000)};h1=bad`));

    expect(response.status).toBe(400);
  });

  it("rejects an expired signature with 408", async () => {
    enableSandbox();
    const { POST } = await import("@/app/api/webhooks/paddle/route");
    const stale = Math.floor(Date.now() / 1000) - 60;
    const response = await POST(
      signedRequest('{"event_id":"evt_01","event_type":"subscription.activated"}', stale),
    );

    expect(response.status).toBe(408);
  });

  it("rejects a bad signature with 401", async () => {
    enableSandbox();
    const { POST } = await import("@/app/api/webhooks/paddle/route");
    const rawBody = '{"event_id":"evt_01","event_type":"subscription.activated"}';
    const tampered = '{"event_id":"evt_02","event_type":"subscription.activated"}';
    const response = await POST(request(tampered, sign(rawBody, Math.floor(Date.now() / 1000))));

    expect(response.status).toBe(401);
  });

  it("checks the raw-body HMAC before attempting JSON parsing", async () => {
    enableSandbox();
    const { POST } = await import("@/app/api/webhooks/paddle/route");

    // Malformed JSON with a bad signature must fail the HMAC check first.
    const badSignature = await POST(
      request("{not-json", sign("other", Math.floor(Date.now() / 1000))),
    );
    expect(badSignature.status).toBe(401);
    await expect(badSignature.json()).resolves.toEqual({ error: "signature_mismatch" });

    // Only after a valid HMAC may the body be parsed and rejected as JSON.
    const validSignature = await POST(signedRequest("{not-json"));
    expect(validSignature.status).toBe(400);
    await expect(validSignature.json()).resolves.toEqual({ error: "invalid_payload" });
  });

  it("rejects a validly signed body without a Paddle event identity", async () => {
    enableSandbox();
    const { POST } = await import("@/app/api/webhooks/paddle/route");
    const response = await POST(signedRequest('{"data":{}}'));

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({ error: "invalid_payload" });
  });

  it("rejects an oversized body with 413", async () => {
    enableSandbox();
    const { POST } = await import("@/app/api/webhooks/paddle/route");
    const response = await POST(request("x".repeat(PADDLE_MAX_BODY_BYTES + 1)));

    expect(response.status).toBe(413);
  });

  it("fails closed with 503 when server storage keys are missing", async () => {
    enableSandbox();
    const { POST } = await import("@/app/api/webhooks/paddle/route");
    const response = await POST(
      signedRequest('{"event_id":"evt_01","event_type":"subscription.activated"}'),
    );

    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toEqual({ error: "paddle_webhook_unavailable" });
  });
});
