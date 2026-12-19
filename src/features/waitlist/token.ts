import { randomBytes, createHash } from "node:crypto";

/**
 * Confirmation tokens are 32 random bytes encoded as base64url (43 chars).
 * Only the SHA-256 hex digest is stored in the database; the raw token lives
 * only in the confirmation link and the user's inbox.
 */

export const CONFIRM_TOKEN_BYTES = 32;
export const CONFIRM_TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
export const CONFIRM_TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

export function generateConfirmToken(): string {
  return randomBytes(CONFIRM_TOKEN_BYTES).toString("base64url");
}

export function isValidConfirmTokenShape(token: unknown): token is string {
  return typeof token === "string" && CONFIRM_TOKEN_PATTERN.test(token);
}

export function hashConfirmToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

export function confirmTokenExpiry(now: Date = new Date()): Date {
  return new Date(now.getTime() + CONFIRM_TOKEN_TTL_MS);
}
