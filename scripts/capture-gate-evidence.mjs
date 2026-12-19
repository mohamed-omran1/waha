import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

/**
 * Captures the committed Build Gate 0 screenshots for the public landing page
 * in both locales at the required viewport sizes.
 *
 * Prerequisites: a production build (`npm run build`) served at
 * GATE_EVIDENCE_BASE_URL (defaults to http://localhost:3000, `npm run start`).
 */

const root = fileURLToPath(new URL("..", import.meta.url));
const baseUrl = (process.env.GATE_EVIDENCE_BASE_URL ?? "http://localhost:3000").replace(
  /\/+$/,
  "",
);
const outputRoot = path.join(root, "docs", "evidence", "gate-0");

const locales = ["en", "ar"];
const viewports = [
  { name: "390x844", width: 390, height: 844 },
  { name: "1440x900", width: 1440, height: 900 },
];

const browser = await chromium.launch();

try {
  for (const locale of locales) {
    await mkdir(path.join(outputRoot, locale), { recursive: true });

    for (const viewport of viewports) {
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        deviceScaleFactor: 1,
        reducedMotion: "reduce",
        locale: locale === "ar" ? "ar-EG" : "en-US",
      });
      const page = await context.newPage();

      await page.goto(`${baseUrl}/${locale}`, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({
        path: path.join(outputRoot, locale, `${viewport.name}.png`),
      });

      await context.close();
    }
  }
} finally {
  await browser.close();
}
