import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const DEMO_STORAGE_KEY = "waha.demo.completed.v1";
const FIXED_TIME = new Date("2026-01-15T12:00:00.000Z");

test("/ar demo progress fills from the inline start", async ({ page }) => {
  await page.clock.install({ time: FIXED_TIME });
  await page.clock.pauseAt(FIXED_TIME);
  await page.goto("/ar");
  await page.waitForLoadState("networkidle");

  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("#demo [data-demo-state]")).toHaveAttribute(
    "data-demo-state",
    "idle",
  );

  await page.getByRole("button", { name: "ازرع بذرة" }).click();
  await page.clock.fastForward(10_000);

  const geometry = await page.locator("#demo [data-demo-progress]").evaluate((container) => {
    const fill = container.querySelector("[data-demo-progress-fill]") as HTMLElement;
    const containerRect = container.getBoundingClientRect();
    const fillRect = fill.getBoundingClientRect();
    return {
      fillEnd: containerRect.right - fillRect.right,
      fillWidth: fillRect.width,
      containerWidth: containerRect.width,
    };
  });

  expect(geometry.fillEnd).toBeLessThan(2);
  expect(geometry.fillWidth / geometry.containerWidth).toBeCloseTo(0.5, 1);
});

test("/ar demo is axe-clean while idle", async ({ page }) => {
  await page.goto("/ar");
  await page.waitForLoadState("networkidle");
  await expect(page.locator("#demo [data-demo-state]")).toHaveAttribute(
    "data-demo-state",
    "idle",
  );

  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});

test("/ar demo is axe-clean when complete", async ({ page }) => {
  await page.addInitScript((key) => {
    window.localStorage.setItem(key, "1");
  }, DEMO_STORAGE_KEY);

  await page.goto("/ar");
  await page.waitForLoadState("networkidle");
  await expect(page.locator("#demo [data-demo-state]")).toHaveAttribute(
    "data-demo-state",
    "complete",
  );

  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});
