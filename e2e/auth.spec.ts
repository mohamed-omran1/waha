import { expect, test, type BrowserContext } from "@playwright/test";

const AUTH_COOKIE_NAME = /^sb-.*-auth-token(\.\d+)?$/;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function waitForAuthCookie(context: BrowserContext) {
  await expect
    .poll(
      async () => (await context.cookies()).some((cookie) => AUTH_COOKIE_NAME.test(cookie.name)),
      { timeout: 15_000 },
    )
    .toBe(true);

  const cookies = await context.cookies();
  return cookies.find((cookie) => AUTH_COOKIE_NAME.test(cookie.name))!;
}

test("creates an anonymous session in the background and keeps it across reloads", async ({
  page,
  context,
}) => {
  await page.goto("/en");
  const authCookie = await waitForAuthCookie(context);

  expect(authCookie.httpOnly).toBe(false);
  expect(authCookie.sameSite).toBe("Lax");
  expect(authCookie.path).toBe("/");

  const firstResponse = await page.request.get("/api/auth/session");
  expect(firstResponse.status()).toBe(200);
  expect(firstResponse.headers()["cache-control"]).toContain("no-store");

  const firstSession = await firstResponse.json();
  expect(firstSession.authenticated).toBe(true);
  expect(firstSession.user.id).toMatch(UUID_PATTERN);
  expect(firstSession.user.isAnonymous).toBe(true);
  expect(firstSession.profile).toMatchObject({ locale: "en" });

  await page.reload();
  await page.waitForLoadState("networkidle");

  const secondResponse = await page.request.get("/api/auth/session");
  expect(secondResponse.status()).toBe(200);
  const secondSession = await secondResponse.json();
  expect(secondSession.user.id).toBe(firstSession.user.id);
  expect(secondSession.profile).toEqual(firstSession.profile);
});

test.describe("Arabic entry", () => {
  test.use({ locale: "ar" });

  test("stores the active locale on a new anonymous profile", async ({ page, context }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/ar$/);
    await waitForAuthCookie(context);

    const response = await page.request.get("/api/auth/session");
    expect(response.status()).toBe(200);
    const session = await response.json();
    expect(session.user.isAnonymous).toBe(true);
    expect(session.profile.locale).toBe("ar");
  });
});

test("session endpoint rejects requests without a session", async ({ request }) => {
  const response = await request.get("/api/auth/session");

  expect(response.status()).toBe(401);
  expect(response.headers()["cache-control"]).toContain("no-store");
  expect(await response.json()).toEqual({
    authenticated: false,
    user: null,
    profile: null,
  });
});
