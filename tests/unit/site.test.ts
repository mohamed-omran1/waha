import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getSiteUrl, normalizeSiteUrl } from "@/lib/site";

const root = fileURLToPath(new URL("../..", import.meta.url));

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("NEXT_PUBLIC_SITE_URL", () => {
  it("trims and normalizes to the origin", () => {
    expect(normalizeSiteUrl(" https://waha.example/path?x=1#frag ")).toBe(
      "https://waha.example",
    );
  });

  it("rejects empty, relative, and non-http URLs", () => {
    expect(() => normalizeSiteUrl(" ")).toThrow(/NEXT_PUBLIC_SITE_URL/);
    expect(() => normalizeSiteUrl("/relative")).toThrow(/NEXT_PUBLIC_SITE_URL/);
    expect(() => normalizeSiteUrl("javascript:alert(1)")).toThrow(/NEXT_PUBLIC_SITE_URL/);
  });

  it("reads the configured value", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://waha.example/");
    expect(getSiteUrl()).toBe("https://waha.example");
  });

  it("falls back to localhost outside production", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("NODE_ENV", "test");
    expect(getSiteUrl()).toBe("http://localhost:3000");
  });

  it("throws in production when missing", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("NODE_ENV", "production");
    expect(() => getSiteUrl()).toThrow(/required in production/);
  });

  it("documents the variable in .env.example", () => {
    const example = readFileSync(path.join(root, ".env.example"), "utf8");
    expect(example).toMatch(/^NEXT_PUBLIC_SITE_URL=$/m);
    expect(example).toMatch(/^RESEND_FROM_EMAIL=$/m);
    expect(example).toMatch(/^RESEND_API_KEY=$/m);
  });
});
