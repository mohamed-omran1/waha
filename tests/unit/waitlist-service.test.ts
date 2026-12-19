import { describe, expect, it } from "vitest";
import { hashClientIpKeyed } from "@/features/waitlist/service";

describe("waitlist per-IP HMAC key", () => {
  it("produces a stable 64-character hex digest", () => {
    const key = "service-role-key-for-tests";
    const digest = hashClientIpKeyed("203.0.113.10", key);

    expect(digest).toMatch(/^[0-9a-f]{64}$/);
    expect(hashClientIpKeyed("203.0.113.10", key)).toBe(digest);
  });

  it("does not contain the raw IP and changes with the service-role key", () => {
    const first = hashClientIpKeyed("203.0.113.10", "key-one");
    const second = hashClientIpKeyed("203.0.113.10", "key-two");

    expect(first).not.toContain("203.0.113.10");
    expect(first).not.toBe(second);
    expect(hashClientIpKeyed("203.0.113.11", "key-one")).not.toBe(first);
  });
});
