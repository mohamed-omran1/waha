import { NextResponse } from "next/server";
import {
  PADDLE_MAX_BODY_BYTES,
  PaddleWebhookStorageError,
  PaddleWebhookUnavailableError,
  getPaddleSandboxConfig,
  parsePaddleEventPayload,
  recordPaddleWebhookEvent,
  verifyPaddleSignature,
} from "@/features/payments/paddle";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };

function jsonResponse(body: Record<string, unknown>, status: number) {
  return NextResponse.json(body, { status, headers: NO_STORE_HEADERS });
}

export async function POST(request: Request) {
  const config = getPaddleSandboxConfig();

  if (!config) {
    console.error("[paddle] Webhook endpoint disabled: sandbox configuration is incomplete.");
    return jsonResponse({ error: "paddle_webhook_unavailable" }, 503);
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return jsonResponse({ error: "invalid_request" }, 400);
  }

  if (Buffer.byteLength(rawBody, "utf8") > PADDLE_MAX_BODY_BYTES) {
    return jsonResponse({ error: "payload_too_large" }, 413);
  }

  // Verify the HMAC over the untouched raw body before any JSON parsing.
  const verification = verifyPaddleSignature({
    rawBody,
    signatureHeader: request.headers.get("paddle-signature"),
    webhookSecret: config.webhookSecret,
  });

  if (!verification.ok) {
    const status =
      verification.reason === "signature_mismatch"
        ? 401
        : verification.reason === "signature_expired"
          ? 408
          : 400;
    return jsonResponse({ error: verification.reason }, status);
  }

  const event = parsePaddleEventPayload(rawBody);
  if (!event) {
    return jsonResponse({ error: "invalid_payload" }, 400);
  }

  try {
    const result = await recordPaddleWebhookEvent({
      eventId: event.event_id,
      eventType: event.event_type,
      rawBody,
    });

    return jsonResponse({ ok: true, duplicate: result === "duplicate" }, 200);
  } catch (error) {
    if (error instanceof PaddleWebhookUnavailableError) {
      console.error("[paddle] Webhook storage is not configured.");
      return jsonResponse({ error: "paddle_webhook_unavailable" }, 503);
    }

    if (error instanceof PaddleWebhookStorageError) {
      console.error("[paddle] Webhook event storage failed.");
      return jsonResponse({ error: "webhook_storage_failed" }, 500);
    }

    console.error("[paddle] Webhook processing failed.");
    return jsonResponse({ error: "webhook_processing_failed" }, 500);
  }
}
