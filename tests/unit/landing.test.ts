import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { copyStatusForLocale, PENDING_REVIEW_LOCALES } from "@/i18n/copy-status";

const root = fileURLToPath(new URL("../..", import.meta.url));

function read(relativePath: string): string {
  return readFileSync(path.join(root, relativePath), "utf8");
}

describe("landing and waitlist architecture", () => {
  it("marks Arabic copy as pending human review by build-time constant", () => {
    expect(PENDING_REVIEW_LOCALES).toEqual(["ar"]);
    expect(copyStatusForLocale("ar")).toBe("pending-review");
    expect(copyStatusForLocale("en")).toBe("reviewed");

    const page = read("src/app/[locale]/(marketing)/page.tsx");
    expect(page).toContain("AnonymousAuthProvider");
    expect(page).toContain('data-copy-status={copyStatus === "pending-review" ? copyStatus : undefined}');
    expect(page).toContain('track("landing_view", { locale })');
    expect(page).toContain('id="demo"');
    expect(page).toContain("<DemoSeed");
    expect(page).not.toContain("data-demo-placeholder");
    expect(read("docs/copy-review.md")).toContain("pending-review");
  });

  it("keeps all service-role waitlist modules server-only", () => {
    for (const file of [
      "src/features/waitlist/service.ts",
      "src/features/waitlist/email.ts",
    ]) {
      expect(read(file).startsWith('import "server-only";')).toBe(true);
    }

    // Only the service module reads the service-role key; client components
    // never import Supabase directly except the browser-safe anon client.
    const service = read("src/features/waitlist/service.ts");
    expect(service).toContain("SUPABASE_SERVICE_ROLE_KEY");
    expect(service).toContain("hashClientIpKeyed");
    expect(read("src/features/waitlist/action.ts")).toContain('"use server"');
    expect(read("src/features/waitlist/action.ts")).not.toContain("SUPABASE_SERVICE_ROLE_KEY");
  });

  it("uses next/og with self-hosted OG fonts and no extra OG dependency", () => {
    const route = read("src/app/api/og/[locale]/route.tsx");
    expect(route).toContain('from "next/og"');
    expect(route).toContain('"public", "fonts", "og"');
    expect(route).toContain("fraunces-latin-700.ttf");
    expect(route).toContain("noto-naskh-arabic-700.ttf");

    const pkg = JSON.parse(read("package.json")) as {
      dependencies?: Record<string, string>;
    };
    expect(pkg.dependencies?.["@vercel/og"]).toBeUndefined();
  });

  it("keeps legal pages as noindex stubs with the legal marker", () => {
    for (const file of [
      "src/app/[locale]/legal/privacy/page.tsx",
      "src/app/[locale]/legal/terms/page.tsx",
    ]) {
      const source = read(file);
      expect(source).toContain("TODO(legal)");
      expect(source).toContain('data-legal-status="stub"');
      expect(source).toMatch(/robots:\s*\{\s*index:\s*false,\s*follow:\s*false\s*\}/);
    }
  });

  it("guards the confirmation route against caching and referrer leakage", () => {
    const proxy = read("src/proxy.ts");
    expect(proxy).toContain('response.headers.set("Cache-Control", "private, no-store")');
    expect(proxy).toContain('response.headers.set("Referrer-Policy", "no-referrer")');

    const page = read("src/app/[locale]/waitlist/confirm/page.tsx");
    expect(page).toContain('referrer: "no-referrer"');
    expect(page).toContain('robots: { index: false, follow: false }');
    expect(page).toContain("await connection()");
    expect(page).toContain("<Suspense");
  });

  it("ships no third-party analytics or tracking SDKs", () => {
    const pkg = JSON.parse(read("package.json")) as {
      dependencies?: Record<string, string>;
    };
    const deps = Object.keys(pkg.dependencies ?? {}).join(" ");
    expect(deps).not.toMatch(/posthog|segment|mixpanel|amplitude|google-analytics|gtag/i);
    expect(read("src/lib/telemetry.ts")).not.toMatch(/fetch\(|XMLHttpRequest|posthog|segment/i);
  });

  it("keeps the demo client-only with no network or account wiring", () => {
    const page = read("src/app/[locale]/(marketing)/page.tsx");
    expect(page).toContain("<DemoSeed");
    expect(page).not.toContain("data-demo-placeholder");

    const seed = read("src/components/demo/demo-seed.tsx");
    expect(seed).not.toMatch(/fetch\(|XMLHttpRequest|supabase/i);

    const timeline = read("src/features/demo/timeline.ts");
    expect(timeline).not.toMatch(/\b(?:document|window|fetch|XMLHttpRequest|localStorage)\b/);
  });

  it("keeps robot/sitemap exclusions in place", () => {
    const robots = read("src/app/robots.ts");
    expect(robots).toContain("/*/design");
    expect(robots).toContain("/*/waitlist/confirm");

    const sitemap = read("src/app/sitemap.ts");
    expect(sitemap).toContain('"/legal/privacy"');
    expect(sitemap).toContain('"/legal/terms"');
    expect(sitemap).not.toContain("design");
    expect(sitemap).not.toContain("confirm");
  });
});
