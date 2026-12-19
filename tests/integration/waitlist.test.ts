import { createHash, randomBytes, randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  confirmWaitlistToken,
  inspectWaitlistToken,
  requestWaitlistSignup,
} from "@/features/waitlist/service";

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

const createdEmails = new Set<string>();

function makeEmail(label: string): string {
  const email = `waitlist-${label}-${randomUUID()}@example.com`.toLowerCase();
  createdEmails.add(email);
  return email;
}

function makeToken(): { token: string; hash: string } {
  const token = randomBytes(32).toString("base64url");
  const hash = createHash("sha256").update(token, "utf8").digest("hex");
  return { token, hash };
}

function extractToken(logged: string): string {
  const match = logged.match(/\/waitlist\/confirm\?token=([A-Za-z0-9_-]{43})/);
  if (!match) {
    throw new Error("confirmation link with a token was not logged");
  }
  return match[1]!;
}

afterEach(async () => {
  vi.restoreAllMocks();
  if (createdEmails.size > 0) {
    await admin.from("waitlist_signups").delete().in("email", [...createdEmails]);
    createdEmails.clear();
  }
});

describe("waitlist double opt-in (local Supabase)", () => {
  it("stores a normalized, hashed signup and confirms it once", async () => {
    const email = makeEmail("flow");
    const info = vi.spyOn(console, "info").mockImplementation(() => {});

    await requestWaitlistSignup({ email: `  ${email.toUpperCase()} `, locale: "ar" });

    const { data: row, error } = await admin
      .from("waitlist_signups")
      .select(
        "email, locale, consent_at, consent_version, confirm_token_hash, confirm_token_expires_at, confirmed_at",
      )
      .eq("email", email)
      .single();

    expect(error).toBeNull();
    expect(row).toMatchObject({
      email,
      locale: "ar",
      consent_version: "v1",
      confirmed_at: null,
    });
    expect(row?.confirm_token_hash).toMatch(/^[0-9a-f]{64}$/);
    const consentMs = new Date(row!.consent_at).getTime();
    const expiryMs = new Date(row!.confirm_token_expires_at).getTime();
    expect(expiryMs - consentMs).toBe(24 * 60 * 60 * 1000);

    const logged = info.mock.calls.map((args) => args.join(" ")).join("\n");
    const token = extractToken(logged);
    expect(logged).toContain("/ar/waitlist/confirm?token=");
    expect(createHash("sha256").update(token, "utf8").digest("hex")).toBe(
      row?.confirm_token_hash,
    );

    await expect(inspectWaitlistToken(token)).resolves.toBe("valid");
    await expect(confirmWaitlistToken(token)).resolves.toBe("confirmed");
    await expect(confirmWaitlistToken(token)).resolves.toBe("invalid");
    await expect(inspectWaitlistToken(token)).resolves.toBe("invalid");

    const { data: confirmed } = await admin
      .from("waitlist_signups")
      .select("confirmed_at, confirm_token_hash, confirm_token_expires_at")
      .eq("email", email)
      .single();
    expect(confirmed?.confirmed_at).toBeTruthy();
    expect(confirmed?.confirm_token_hash).toBeNull();
    expect(confirmed?.confirm_token_expires_at).toBeNull();
  });

  it("rotates the token on repeat requests while unconfirmed", async () => {
    const email = makeEmail("rotate");
    const info = vi.spyOn(console, "info").mockImplementation(() => {});

    await requestWaitlistSignup({ email, locale: "en" });
    const firstToken = extractToken(info.mock.calls.flat().join("\n"));

    info.mockClear();
    await requestWaitlistSignup({ email: email.toUpperCase(), locale: "en" });
    const secondToken = extractToken(info.mock.calls.flat().join("\n"));

    expect(secondToken).not.toBe(firstToken);
    await expect(inspectWaitlistToken(firstToken)).resolves.toBe("invalid");
    await expect(inspectWaitlistToken(secondToken)).resolves.toBe("valid");

    const { data } = await admin
      .from("waitlist_signups")
      .select("id")
      .eq("email", email);
    expect(data).toHaveLength(1);
  });

  it("does not resend or rotate once confirmed", async () => {
    const email = makeEmail("confirmed");
    const info = vi.spyOn(console, "info").mockImplementation(() => {});

    await requestWaitlistSignup({ email, locale: "en" });
    const token = extractToken(info.mock.calls.flat().join("\n"));
    await expect(confirmWaitlistToken(token)).resolves.toBe("confirmed");

    const { data: before } = await admin
      .from("waitlist_signups")
      .select("confirmed_at")
      .eq("email", email)
      .single();

    info.mockClear();
    await requestWaitlistSignup({ email, locale: "en" });
    expect(info).not.toHaveBeenCalled();

    const { data: after } = await admin
      .from("waitlist_signups")
      .select("confirmed_at, confirm_token_hash")
      .eq("email", email)
      .single();
    expect(after?.confirmed_at).toBe(before?.confirmed_at);
    expect(after?.confirm_token_hash).toBeNull();
  });

  it("treats expired and unknown tokens as neutral states", async () => {
    const email = makeEmail("expired");
    const { token, hash } = makeToken();

    const { error } = await admin.from("waitlist_signups").insert({
      email,
      locale: "en",
      consent_at: new Date().toISOString(),
      consent_version: "v1",
      confirm_token_hash: hash,
      confirm_token_expires_at: new Date(Date.now() - 60_000).toISOString(),
    });
    expect(error).toBeNull();

    await expect(inspectWaitlistToken(token)).resolves.toBe("expired");
    await expect(confirmWaitlistToken(token)).resolves.toBe("expired");
    await expect(inspectWaitlistToken(makeToken().token)).resolves.toBe("invalid");

    const { data } = await admin
      .from("waitlist_signups")
      .select("confirmed_at")
      .eq("email", email)
      .single();
    expect(data?.confirmed_at).toBeNull();
  });
});
