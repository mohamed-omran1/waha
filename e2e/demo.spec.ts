import { expect, test, type Page } from "@playwright/test";

const DEMO_STORAGE_KEY = "waha.demo.completed.v1";
const FIXED_TIME = new Date("2026-01-15T12:00:00.000Z");

async function readSessionUserId(page: Page): Promise<string | null> {
  const response = await page.request.get("/api/auth/session");
  if (response.status() !== 200) return null;

  const body = (await response.json()) as {
    authenticated?: boolean;
    user?: { id?: string } | null;
  };
  return body.authenticated && body.user?.id ? body.user.id : null;
}

async function openWithPausedClock(page: Page, path: string) {
  await page.clock.install({ time: FIXED_TIME });
  await page.clock.pauseAt(FIXED_TIME);
  await page.goto(path);
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
}

test("plays the twenty-second demo with no network requests or account changes", async ({
  page,
}) => {
  await openWithPausedClock(page, "/en");

  const state = page.locator("#demo [data-demo-state]");
  const live = page.locator('#demo [aria-live="polite"]');
  const progress = page.locator("#demo [data-demo-progress]");
  await expect(state).toHaveAttribute("data-demo-state", "idle");
  await expect(live).toHaveText("");

  const sessionBefore = await readSessionUserId(page);
  const requests: string[] = [];
  page.on("request", (request) => {
    requests.push(`${request.method()} ${request.url()}`);
  });

  await page.getByRole("button", { name: "Plant a seed" }).click();
  await expect(state).toHaveAttribute("data-demo-state", "planted");
  await expect(live).toHaveText("Your seed is settling into the sand.");
  await expect(progress).toHaveAttribute("aria-valuenow", "0");

  await page.clock.fastForward(5_000);
  await expect(state).toHaveAttribute("data-demo-state", "sprout");
  await expect(live).toHaveText("A first leaf opens toward the light.");
  await expect(progress).toHaveAttribute("aria-valuenow", "25");

  await page.clock.fastForward(5_000);
  await expect(state).toHaveAttribute("data-demo-state", "grown");
  await expect(live).toHaveText("Your palm is finding its shape.");
  await expect(progress).toHaveAttribute("aria-valuenow", "50");

  await page.clock.fastForward(10_000);
  await expect(state).toHaveAttribute("data-demo-state", "complete");
  await expect(live).toHaveText("It grew.");
  await expect(progress).toHaveAttribute("aria-valuenow", "100");

  expect(requests).toEqual([]);
  const sessionAfter = await readSessionUserId(page);
  if (sessionBefore !== null) {
    expect(sessionAfter).toBe(sessionBefore);
  }

  const storage = await page.evaluate(() => {
    const keys = Object.keys(window.localStorage).filter((key) => /^waha\.demo\./.test(key));
    return {
      keys,
      value: window.localStorage.getItem("waha.demo.completed.v1"),
    };
  });
  expect(storage).toEqual({ keys: [DEMO_STORAGE_KEY], value: "1" });

  const animationName = await page
    .locator("#demo [data-demo-animated]")
    .first()
    .evaluate((element) => getComputedStyle(element).animationName);
  expect(animationName).toBe("waha-rise");
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("jumps straight to complete without animation", async ({ page }) => {
    await page.goto("/en");
    await page.waitForLoadState("networkidle");

    const state = page.locator("#demo [data-demo-state]");
    await expect(state).toHaveAttribute("data-demo-state", "idle");

    await page.getByRole("button", { name: "Plant a seed" }).click();
    await expect(state).toHaveAttribute("data-demo-state", "complete");
    await expect(page.locator('#demo [aria-live="polite"]')).toHaveText("It grew.");
    await expect(page.locator("#demo [data-demo-progress]")).toHaveAttribute(
      "aria-valuenow",
      "100",
    );

    const animationName = await page
      .locator("#demo [data-demo-animated]")
      .first()
      .evaluate((element) => getComputedStyle(element).animationName);
    expect(animationName).toBe("none");
  });
});

test("returning visitors see the completed state and can replay", async ({ page }) => {
  await page.addInitScript((key) => {
    window.localStorage.setItem(key, "1");
  }, DEMO_STORAGE_KEY);

  await page.goto("/en");
  await page.waitForLoadState("networkidle");

  const state = page.locator("#demo [data-demo-state]");
  await expect(state).toHaveAttribute("data-demo-state", "complete");
  await expect(page.locator('#demo a[href="#waitlist"]')).toBeVisible();

  await page.getByRole("button", { name: "Plant another seed" }).click();
  await expect(state).toHaveAttribute("data-demo-state", "planted");
  await expect(page.locator("#demo [data-demo-progress]")).toHaveAttribute("aria-valuenow", "0");
});
