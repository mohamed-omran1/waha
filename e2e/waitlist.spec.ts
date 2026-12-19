import { createHash, randomBytes, randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";

function requireEnv(name: "NEXT_PUBLIC_SUPABASE_URL" | "SUPABASE_SERVICE_ROLE_KEY"): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `E2E waitlist tests require ${name}. ` +
        "Start local Supabase and map it from `supabase status -o env`.",
    );
  }
  return value;
}

function adminClient() {
  return createClient(
    requireEnv("NEXT_PUBLIC_SUPABASE_URL"),
    requireEnv("SUPABASE_SERVICE_ROLE_KEY"),
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    },
  );
}

function makeToken(): { token: string; hash: string } {
  const token = randomBytes(32).toString("base64url");
  const hash = createHash("sha256").update(token, "utf8").digest("hex");
  return { token, hash };
}

function uniqueEmail(label: string): string {
  return `waitlist-e2e-${label}-${randomUUID()}@example.com`.toLowerCase();
}

test("waitlist form validates accessibly and returns a generic success", async ({ page }) => {
  const email = uniqueEmail("form");
  const admin = adminClient();

  await page.goto("/en");

  // Invalid email.
  await page.locator("#waitlist-email").fill("not-an-email");
  await page.locator("#waitlist form button[type=submit]").click();
  await expect(page.locator("#waitlist-email-error")).toBeVisible();
  await expect(page.locator("#waitlist-email")).toHaveAttribute("aria-invalid", "true");

  // Valid email without consent.
  await page.locator("#waitlist-email").fill(email);
  await page.locator("#waitlist form button[type=submit]").click();
  await expect(page.locator("#waitlist-consent-error")).toBeVisible();
  await expect(page.locator("#waitlist-email")).toHaveValue(email);

  // Consent completed.
  await page.locator("#waitlist-consent").check();
  await page.locator("#waitlist form button[type=submit]").click();
  await expect(page.locator("#waitlist [role=status]")).toBeVisible();
  await expect(page.locator("#waitlist [role=status]")).toContainText(
    "a confirmation link is on its way",
  );

  const { data, error } = await admin
    .from("waitlist_signups")
    .select("email, consent_version, confirmed_at, confirm_token_hash")
    .eq("email", email)
    .single();

  expect(error).toBeNull();
  expect(data?.email).toBe(email);
  expect(data?.consent_version).toBe("v1");
  expect(data?.confirmed_at).toBeNull();
  expect(data?.confirm_token_hash).toMatch(/^[0-9a-f]{64}$/);

  await admin.from("waitlist_signups").delete().eq("email", email);
  await admin.from("waitlist_attempts").delete().neq("ip_hash", "");
});

test("confirm page requires an explicit POST, confirms once, and blocks reuse", async ({
  page,
}) => {
  const email = uniqueEmail("confirm");
  const { token, hash } = makeToken();
  const admin = adminClient();

  const { error } = await admin.from("waitlist_signups").insert({
    email,
    locale: "en",
    consent_at: new Date().toISOString(),
    consent_version: "v1",
    confirm_token_hash: hash,
    confirm_token_expires_at: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
  });
  expect(error).toBeNull();

  try {
    const response = await page.goto(`/en/waitlist/confirm?token=${token}`);
    expect(response?.status()).toBe(200);
    expect(response?.headers()["cache-control"]).toContain("no-store");
    expect(response?.headers()["referrer-policy"]).toBe("no-referrer");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expect(page.getByRole("button", { name: "Confirm my place" })).toBeVisible();

    // A GET inspection must not confirm the address.
    const { data: afterGet } = await admin
      .from("waitlist_signups")
      .select("confirmed_at, confirm_token_hash")
      .eq("email", email)
      .single();
    expect(afterGet?.confirmed_at).toBeNull();
    expect(afterGet?.confirm_token_hash).toBe(hash);

    await page.getByRole("button", { name: "Confirm my place" }).click();
    await expect(page.getByRole("status")).toContainText("Your place is confirmed.");

    const { data: confirmed } = await admin
      .from("waitlist_signups")
      .select("confirmed_at, confirm_token_hash, confirm_token_expires_at")
      .eq("email", email)
      .single();
    expect(confirmed?.confirmed_at).toBeTruthy();
    expect(confirmed?.confirm_token_hash).toBeNull();
    expect(confirmed?.confirm_token_expires_at).toBeNull();

    await page.goto(`/en/waitlist/confirm?token=${token}`);
    await expect(page.getByRole("status")).toContainText("not valid");
  } finally {
    await admin.from("waitlist_signups").delete().eq("email", email);
  }
});

test("confirm page shows neutral states for expired and missing tokens", async ({ page }) => {
  const email = uniqueEmail("expired");
  const { token, hash } = makeToken();
  const admin = adminClient();

  const { error } = await admin.from("waitlist_signups").insert({
    email,
    locale: "ar",
    consent_at: new Date().toISOString(),
    consent_version: "v1",
    confirm_token_hash: hash,
    confirm_token_expires_at: new Date(Date.now() - 60_000).toISOString(),
  });
  expect(error).toBeNull();

  try {
    await page.goto(`/ar/waitlist/confirm?token=${token}`);
    await expect(page.getByRole("status")).toContainText("انتهت صلاحية");
    await expect(page.getByRole("button")).toHaveCount(0);

    await page.goto("/en/waitlist/confirm");
    await expect(page.getByRole("status")).toContainText("not valid");
  } finally {
    await admin.from("waitlist_signups").delete().eq("email", email);
  }
});
