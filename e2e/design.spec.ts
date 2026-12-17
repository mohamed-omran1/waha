import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const locale of ["en", "ar"] as const) {
  test(`/${locale}/design has no axe violations`, async ({ page }) => {
    await page.goto(`/${locale}/design`);

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
      .analyze();

    expect(results.violations).toEqual([]);
  });

  test(`/${locale}/design is marked noindex`, async ({ page }) => {
    await page.goto(`/${locale}/design`);

    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  });
}

test("mirrored chrome follows the reading direction", async ({ page }) => {
  // English (LTR): progress fills from the left, back chevron points left.
  await page.goto("/en/design");
  const enProgress = await page.getByRole("progressbar").evaluate((container) => {
    const fill = container.firstElementChild as HTMLElement;
    const containerRect = container.getBoundingClientRect();
    const fillRect = fill.getBoundingClientRect();
    return {
      fillStart: fillRect.left - containerRect.left,
      fillWidth: fillRect.width,
      containerWidth: containerRect.width,
    };
  });
  expect(enProgress.fillStart).toBeLessThan(2);
  expect(enProgress.fillWidth / enProgress.containerWidth).toBeCloseTo(2 / 3, 1);
  const enChevronScale = await page
    .locator("svg.rtl\\:-scale-x-100")
    .first()
    .evaluate((svg) => getComputedStyle(svg).scale);
  expect(enChevronScale).toBe("none");

  // Arabic (RTL): progress fills from the right, back chevron is mirrored.
  await page.goto("/ar/design");
  const arProgress = await page.getByRole("progressbar").evaluate((container) => {
    const fill = container.firstElementChild as HTMLElement;
    const containerRect = container.getBoundingClientRect();
    const fillRect = fill.getBoundingClientRect();
    return {
      fillEnd: containerRect.right - fillRect.right,
      fillWidth: fillRect.width,
      containerWidth: containerRect.width,
    };
  });
  expect(arProgress.fillEnd).toBeLessThan(2);
  expect(arProgress.fillWidth / arProgress.containerWidth).toBeCloseTo(2 / 3, 1);

  const arChevronScale = await page
    .locator("svg.rtl\\:-scale-x-100")
    .first()
    .evaluate((svg) => getComputedStyle(svg).scale);
  expect(arChevronScale).toMatch(/^-1(\s|$)/);

  // Direction-bearing icons (play, clock) are never mirrored.
  const playIconScale = await page
    .locator("section svg.lucide-play")
    .first()
    .evaluate((svg) => getComputedStyle(svg).scale);
  expect(playIconScale).toBe("none");
});

test("reduced-motion toggle sets the root attribute", async ({ page }) => {
  await page.goto("/en/design");
  await page.waitForLoadState("networkidle");

  const toggle = page.getByLabel("Reduce motion");
  await expect(page.locator("html")).not.toHaveAttribute("data-reduced-motion", "true");

  await toggle.check();
  await expect(page.locator("html")).toHaveAttribute("data-reduced-motion", "true");

  await toggle.uncheck();
  await expect(page.locator("html")).not.toHaveAttribute("data-reduced-motion", "true");
});

test("design pages make no remote font requests", async ({ page }) => {
  const remoteRequests: string[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (url.hostname !== "localhost" && url.hostname !== "127.0.0.1") {
      remoteRequests.push(request.url());
    }
  });

  await page.goto("/en/design");
  await page.waitForLoadState("networkidle");
  await page.goto("/ar/design");
  await page.waitForLoadState("networkidle");

  expect(remoteRequests).toEqual([]);
});

test.describe("RTL visual baseline", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("/ar/design matches the baseline", async ({ page }) => {
    await page.goto("/ar/design");
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => document.fonts.ready);

    await expect(page).toHaveScreenshot("ar-design.png", {
      maxDiffPixelRatio: 0.01,
    });
  });
});
