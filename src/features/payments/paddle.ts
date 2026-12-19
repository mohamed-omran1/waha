import "server-only";

import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

/**
 * Sandbox-only Paddle webhook verification. This module must never be imported
 * from client components; `server-only` enforces that at build time.
 *
 * Phase 0 only verifies incoming sandbox webhooks and records hash-only
 * receipts for idempotency. No checkout, entitlement update, or live payment
 * path exists here.
 */

export const PADDLE_SIGNATURE_TOLERANCE_SECONDS = 5;
export const PADDLE_MAX_BODY_BYTES = 1024 * 1024;

const SHA256_HEX_PATTERN = /^[0-9a-f]{64}$/;
const TIMESTAMP_PATTERN = /^\d{1,12}$/;

export type PaddleSandboxConfig = {
  environment: "sandbox";
  apiKey: string;
  webhookSecret: string;
};

type PaddleEnv = Readonly<Record<string, string | undefined>>;

type PaddleStorageEnv = Readonly<Record<string, string | undefined>>;

export class PaddleWebhookUnavailableError extends Error {
  constructor() {
    super("paddle_webhook_unavailable");
    this.name = "PaddleWebhookUnavailableError";
  }
}

export class PaddleWebhookStorageError extends Error {
  constructor() {
    super("paddle_webhook_storage_failed");
    this.name = "PaddleWebhookStorageError";
  }
}

/**
 * Returns the sandbox configuration only when the environment is explicitly
 * sandbox and both server keys are present. Anything else fails closed.
 */
export function getPaddleSandboxConfig(env: PaddleEnv = process.env): PaddleSandboxConfig | null {
  const environment = env.PADDLE_ENV?.trim();
  const apiKey = env.PADDLE_API_KEY?.trim();
  const webhookSecret = env.PADDLE_WEBHOOK_SECRET?.trim();

  if (environment !== "sandbox" || !apiKey || !webhookSecret) {
    return null;
  }

  return {
    environment: "sandbox",
    apiKey,
    webhookSecret,
  };
}

type ParsedSignatureHeader = {
  timestamp: number;
  signatures: string[];
};

function parseSignatureHeader(header: string): ParsedSignatureHeader | null {
  if (!header || header.length > 4096) {
    return null;
  }

  let timestamp: string | null = null;
  const signatures: string[] = [];

  for (const rawPart of header.split(";")) {
    const part = rawPart.trim();
    if (!part) {
      return null;
    }

    const separator = part.indexOf("=");
    if (separator <= 0) {
      return null;
    }

    const key = part.slice(0, separator).trim();
    const value = part.slice(separator + 1).trim();
    if (!value) {
      return null;
    }

    if (key === "ts") {
      if (timestamp !== null) {
        return null;
      }
      timestamp = value;
    } else if (key === "h1") {
      if (!SHA256_HEX_PATTERN.test(value)) {
        return null;
      }
      signatures.push(value.toLowerCase());
    } else {
      // Fail closed on unknown signature header fields.
      return null;
    }
  }

  if (!timestamp || !TIMESTAMP_PATTERN.test(timestamp) || signatures.length === 0) {
    return null;
  }

  const timestampSeconds = Number(timestamp);
  if (!Number.isSafeInteger(timestampSeconds) || timestampSeconds <= 0) {
    return null;
  }

  return { timestamp: timestampSeconds, signatures };
}

export type PaddleSignatureVerification =
  | { ok: true }
  | {
      ok: false;
      reason: "malformed_signature" | "signature_expired" | "signature_mismatch";
    };

/**
 * Verifies the raw-body HMAC before any JSON parsing may happen. Paddle signs
 * `${ts}:${rawBody}` with HMAC-SHA-256 using the notification setting secret,
 * and sends `Paddle-Signature: ts=<unix>;h1=<hex>` (multiple h1 values are
 * accepted for future secret rotation).
 */
export function verifyPaddleSignature(input: {
  rawBody: string;
  signatureHeader: string | null | undefined;
  webhookSecret: string;
  nowMs?: number;
}): PaddleSignatureVerification {
  if (!input.signatureHeader) {
    return { ok: false, reason: "malformed_signature" };
  }

  const parsed = parseSignatureHeader(input.signatureHeader);
  if (!parsed) {
    return { ok: false, reason: "malformed_signature" };
  }

  const nowMs = input.nowMs ?? Date.now();
  const timestampMs = parsed.timestamp * 1000;
  if (Math.abs(nowMs - timestampMs) > PADDLE_SIGNATURE_TOLERANCE_SECONDS * 1000) {
    return { ok: false, reason: "signature_expired" };
  }

  if (!input.webhookSecret) {
    return { ok: false, reason: "signature_mismatch" };
  }

  const signedPayload = `${parsed.timestamp}:${input.rawBody}`;
  const expected = Buffer.from(
    createHmac("sha256", input.webhookSecret).update(signedPayload, "utf8").digest("hex"),
    "hex",
  );

  let matched = 0;
  for (const candidateHex of parsed.signatures) {
    const candidate = Buffer.from(candidateHex, "hex");
    if (candidate.length === expected.length && timingSafeEqual(expected, candidate)) {
      matched |= 1;
    }
  }

  return matched === 1 ? { ok: true } : { ok: false, reason: "signature_mismatch" };
}

const paddleEventIdentitySchema = z.object({
  event_id: z
    .string()
    .min(1)
    .max(255)
    .refine((value) => value === value.trim() && !/\s/.test(value)),
  event_type: z
    .string()
    .min(1)
    .max(128)
    .regex(/^[a-z0-9_]+(?:\.[a-z0-9_]+)+$/),
});

export type PaddleEventIdentity = z.infer<typeof paddleEventIdentitySchema>;

/**
 * Parses only the non-sensitive event identity after signature verification.
 * The rest of the payload is intentionally discarded and never persisted.
 */
export function parsePaddleEventPayload(rawBody: string): PaddleEventIdentity | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return null;
  }

  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    return null;
  }

  const result = paddleEventIdentitySchema.safeParse(parsed);
  return result.success ? result.data : null;
}

export function hashPaddlePayload(rawBody: string): string {
  return createHash("sha256").update(rawBody, "utf8").digest("hex");
}

export function hashPaddleEventId(eventId: string): string {
  return createHash("sha256").update(eventId, "utf8").digest("hex");
}

function getServiceClient(env: PaddleStorageEnv = process.env): SupabaseClient {
  const url = env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !serviceRoleKey) {
    throw new PaddleWebhookUnavailableError();
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

export type RecordPaddleWebhookResult = "recorded" | "duplicate";

/**
 * Stores a hash-only receipt for a verified Paddle event. Duplicate deliveries
 * of the same event id are acknowledged without inserting another row.
 */
export async function recordPaddleWebhookEvent(input: {
  eventId: string;
  eventType: string;
  rawBody: string;
}): Promise<RecordPaddleWebhookResult> {
  const eventIdHash = hashPaddleEventId(input.eventId);
  const payloadHash = hashPaddlePayload(input.rawBody);

  if (!SHA256_HEX_PATTERN.test(eventIdHash) || !SHA256_HEX_PATTERN.test(payloadHash)) {
    throw new PaddleWebhookStorageError();
  }

  const client = getServiceClient();
  const { error } = await client.from("webhook_events").insert({
    event_id_hash: eventIdHash,
    event_type: input.eventType,
    payload_hash: payloadHash,
  });

  if (!error) {
    return "recorded";
  }

  if (error.code === "23505") {
    return "duplicate";
  }

  throw new PaddleWebhookStorageError();
}
