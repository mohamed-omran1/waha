import { describe, expect, it } from "vitest";
import {
  CONFIRM_TOKEN_BYTES,
  CONFIRM_TOKEN_TTL_MS,
  confirmTokenExpiry,
  generateConfirmToken,
  hashConfirmToken,
  isValidConfirmTokenShape,
} from "@/features/waitlist/token";

describe("waitlist confirmation tokens", () => {
  it("generates 32 random bytes as 43 base64url characters", () => {
    const token = generateConfirmToken();

    expect(CONFIRM_TOKEN_BYTES).toBe(32);
    expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(isValidConfirmTokenShape(token)).toBe(true);
  });

  it("generates distinct tokens", () => {
    const tokens = new Set(Array.from({ length: 20 }, () => generateConfirmToken()));
    expect(tokens.size).toBe(20);
  });

  it("stores only a 64-character SHA-256 hex digest", () => {
    const token = generateConfirmToken();
    const digest = hashConfirmToken(token);

    expect(digest).toMatch(/^[0-9a-f]{64}$/);
    expect(digest).not.toContain(token);
    expect(hashConfirmToken(token)).toBe(digest);
    expect(hashConfirmToken(generateConfirmToken())).not.toBe(digest);
  });

  it("expires exactly 24 hours after creation", () => {
    const now = new Date("2026-12-19T12:00:00.000Z");
    const expiry = confirmTokenExpiry(now);

    expect(CONFIRM_TOKEN_TTL_MS).toBe(24 * 60 * 60 * 1000);
    expect(expiry.toISOString()).toBe("2026-12-20T12:00:00.000Z");
  });

  it.each([undefined, null, "", "short", "a".repeat(44), "a".repeat(42) + "!", 42])(
    "rejects malformed token %s",
    (token) => {
      expect(isValidConfirmTokenShape(token)).toBe(false);
    },
  );
});
