import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  process.env.PLAYWRIGHT_BASE_URL ??
  "http://localhost:3000"
).replace(/\/+$/, "");

test("English landing exposes the approved structure and metadata", async ({ page }) => {
  const response = await page.goto("/en");

  expect(response?.status()).toBe(200);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await expect(page.locator("main[data-copy-status]")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  // Live demo starts idle and renders no placeholder.
  await expect(page.locator('#demo [data-demo-state="idle"]')).toBeVisible();
  await expect(page.locator("[data-demo-placeholder]")).toHaveCount(0);
  await expect(page.locator("#waitlist-email")).toBeVisible();
  await expect(page.locator("#waitlist-consent")).toBeVisible();

  // Legal stubs are linked from the footer.
  await expect(page.locator('footer a[href="/en/legal/privacy"]')).toBeVisible();
  await expect(page.locator('footer a[href="/en/legal/terms"]')).toBeVisible();

  // Canonical and alternate language metadata.
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${siteUrl}/en`);
  await expect(page.locator('link[rel="alternate"][hreflang="ar"]')).toHaveAttribute(
    "href",
    `${siteUrl}/ar`,
  );
  await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
    "href",
    `${siteUrl}/en`,
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    `${siteUrl}/api/og/en`,
  );
});

test("Arabic landing marks draft copy pending review and renders rtl", async ({ page }) => {
  const response = await page.goto("/ar");

  expect(response?.status()).toBe(200);
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator('main[data-copy-status="pending-review"]')).toBeVisible();
  await expect(page.locator('#demo [data-demo-state="idle"]')).toBeVisible();
  await expect(page.locator("[data-demo-placeholder]")).toHaveCount(0);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${siteUrl}/ar`);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    `${siteUrl}/api/og/ar`,
  );
});

for (const locale of ["en", "ar"] as const) {
  test(`/${locale} landing has no axe violations`, async ({ page }) => {
    await page.goto(`/${locale}`);

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
      .analyze();

    expect(results.violations).toEqual([]);
  });

  test(`/${locale} Open Graph image is served as PNG`, async ({ request }) => {
    const response = await request.get(`/api/og/${locale}`);

    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("image/png");
    const body = await response.body();
    expect(body.length).toBeGreaterThan(1000);
    expect([...body.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
  });

  test(`/${locale} legal stubs are clearly unpublished and noindex`, async ({ page }) => {
    for (const slug of ["privacy", "terms"] as const) {
      await page.goto(`/${locale}/legal/${slug}`);
      await expect(page.locator('main[data-legal-status="stub"]')).toBeVisible();
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    }
  });
}

test("robots and sitemap expose only indexable public routes", async ({ request }) => {
  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  const robotsBody = await robots.text();
  expect(robotsBody).toContain(`Sitemap: ${siteUrl}/sitemap.xml`);
  expect(robotsBody).toContain("Disallow: /*/design");
  expect(robotsBody).toContain("Disallow: /*/waitlist/confirm");

  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  const sitemapBody = await sitemap.text();
  expect(sitemapBody).toContain(`${siteUrl}/en`);
  expect(sitemapBody).toContain(`${siteUrl}/ar`);
  expect(sitemapBody).toContain(`${siteUrl}/en/legal/privacy`);
  expect(sitemapBody).toContain(`${siteUrl}/ar/legal/terms`);
  expect(sitemapBody).not.toContain("/design");
  expect(sitemapBody).not.toContain("/waitlist/confirm");
});
