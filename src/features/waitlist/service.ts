import "server-only";

import { createHmac } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { AppLocale } from "@/i18n/routing";
import { getSiteUrl } from "@/lib/site";
import { sendWaitlistConfirmation } from "./email";
import {
  confirmTokenExpiry,
  generateConfirmToken,
  hashConfirmToken,
  isValidConfirmTokenShape,
} from "./token";

/**
 * Service-role waitlist operations. This module must never be imported from
 * client components; `server-only` enforces that at build time.
 *
 * The HMAC key for per-IP rate-limit hashes is tied to
 * SUPABASE_SERVICE_ROLE_KEY and the result is only stored on short-lived
 * waitlist_attempts rows (pruned after 24h), never as a permanent identity.
 */

export const WAITLIST_CONSENT_VERSION = "v1";

type ServiceEnv = {
  url: string;
  serviceRoleKey: string;
};

function getServiceEnv(): ServiceEnv {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !serviceRoleKey) {
    throw new Error(
      "Waitlist requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
    );
  }

  return { url, serviceRoleKey };
}

function getServiceClient(): SupabaseClient {
  const { url, serviceRoleKey } = getServiceEnv();
  return createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

export function hashClientIpKeyed(ip: string, serviceRoleKey: string): string {
  return createHmac("sha256", serviceRoleKey)
    .update(`waha:waitlist-ip:v1:${ip}`, "utf8")
    .digest("hex");
}

export function hashClientIp(ip: string): string {
  const { serviceRoleKey } = getServiceEnv();
  return hashClientIpKeyed(ip, serviceRoleKey);
}

export async function recordWaitlistAttempt(ipHash: string): Promise<boolean> {
  const client = getServiceClient();
  const { data, error } = await client.rpc("record_waitlist_attempt", {
    p_ip_hash: ipHash,
  });

  if (error) {
    throw new Error("waitlist_attempt_failed");
  }

  if (typeof data !== "boolean") {
    throw new Error("waitlist_attempt_invalid_response");
  }

  return data;
}

async function issueConfirmationForExisting(
  client: SupabaseClient,
  normalizedEmail: string,
  locale: AppLocale,
  tokenHash: string,
  expiresAt: string,
  consentAt: string,
): Promise<boolean> {
  const { data: existing, error: selectError } = await client
    .from("waitlist_signups")
    .select("id, confirmed_at")
    .eq("email", normalizedEmail)
    .maybeSingle();

  if (selectError) {
    throw new Error("waitlist_lookup_failed");
  }

  if (!existing || existing.confirmed_at) {
    return false;
  }

  const { data: updated, error: updateError } = await client
    .from("waitlist_signups")
    .update({
      locale,
      consent_at: consentAt,
      consent_version: WAITLIST_CONSENT_VERSION,
      confirm_token_hash: tokenHash,
      confirm_token_expires_at: expiresAt,
    })
    .eq("email", normalizedEmail)
    .is("confirmed_at", null)
    .select("id");

  if (updateError) {
    throw new Error("waitlist_update_failed");
  }

  return Array.isArray(updated) && updated.length > 0;
}

export async function requestWaitlistSignup(input: {
  email: string;
  locale: AppLocale;
}): Promise<void> {
  const normalizedEmail = input.email.trim().toLowerCase();
  const token = generateConfirmToken();
  const tokenHash = hashConfirmToken(token);
  const now = new Date();
  const consentAt = now.toISOString();
  const expiresAt = confirmTokenExpiry(now).toISOString();
  const client = getServiceClient();

  let shouldSendConfirmation = false;

  const { error: insertError } = await client.from("waitlist_signups").insert({
    email: normalizedEmail,
    locale: input.locale,
    consent_at: consentAt,
    consent_version: WAITLIST_CONSENT_VERSION,
    confirm_token_hash: tokenHash,
    confirm_token_expires_at: expiresAt,
  });

  if (!insertError) {
    shouldSendConfirmation = true;
  } else if (insertError.code === "23505") {
    shouldSendConfirmation = await issueConfirmationForExisting(
      client,
      normalizedEmail,
      input.locale,
      tokenHash,
      expiresAt,
      consentAt,
    );
  } else {
    throw new Error("waitlist_insert_failed");
  }

  if (shouldSendConfirmation) {
    const confirmUrl = `${getSiteUrl()}/${input.locale}/waitlist/confirm?token=${encodeURIComponent(token)}`;

    try {
      await sendWaitlistConfirmation({
        email: normalizedEmail,
        confirmUrl,
        locale: input.locale,
      });
    } catch {
      // Never throw or log details containing the recipient address.
      console.error("[waitlist] Confirmation email could not be sent.");
    }
  }
}

export type ConfirmInspection = "valid" | "expired" | "invalid";

export async function inspectWaitlistToken(token: unknown): Promise<ConfirmInspection> {
  if (!isValidConfirmTokenShape(token)) {
    return "invalid";
  }

  const tokenHash = hashConfirmToken(token);
  const client = getServiceClient();
  const { data, error } = await client
    .from("waitlist_signups")
    .select("id, confirmed_at, confirm_token_expires_at")
    .eq("confirm_token_hash", tokenHash)
    .maybeSingle();

  if (error) {
    throw new Error("waitlist_inspect_failed");
  }

  if (!data || data.confirmed_at) {
    return "invalid";
  }

  if (
    !data.confirm_token_expires_at ||
    new Date(data.confirm_token_expires_at).getTime() <= Date.now()
  ) {
    return "expired";
  }

  return "valid";
}

export async function confirmWaitlistToken(
  token: unknown,
): Promise<"confirmed" | "expired" | "invalid"> {
  if (!isValidConfirmTokenShape(token)) {
    return "invalid";
  }

  const tokenHash = hashConfirmToken(token);
  const nowIso = new Date().toISOString();
  const client = getServiceClient();
  const { data, error } = await client
    .from("waitlist_signups")
    .update({
      confirmed_at: nowIso,
      confirm_token_hash: null,
      confirm_token_expires_at: null,
    })
    .eq("confirm_token_hash", tokenHash)
    .is("confirmed_at", null)
    .gt("confirm_token_expires_at", nowIso)
    .select("id");

  if (error) {
    throw new Error("waitlist_confirm_failed");
  }

  if (Array.isArray(data) && data.length === 1) {
    return "confirmed";
  }

  return (await inspectWaitlistToken(token)) === "expired" ? "expired" : "invalid";
}
