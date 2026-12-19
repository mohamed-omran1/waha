import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = fileURLToPath(new URL("../..", import.meta.url));

type Assertion = [string, { minScore?: number; maxNumericValue?: number }?];

function readJson<T>(relativePath: string): T {
  return JSON.parse(readFileSync(path.join(root, relativePath), "utf8")) as T;
}

type LighthouseConfig = {
  ci?: {
    collect?: {
      url?: string[];
      startServerCommand?: string;
      numberOfRuns?: number;
    };
    assert?: {
      assertions?: Record<string, Assertion>;
    };
  };
};

describe("Lighthouse CI config (lighthouserc.json)", () => {
  const config = readJson<LighthouseConfig>("lighthouserc.json");

  it("audits both locales", () => {
    expect(config.ci?.collect?.url).toEqual([
      "http://localhost:3000/en",
      "http://localhost:3000/ar",
    ]);
  });

  it("starts the production server", () => {
    expect(config.ci?.collect?.startServerCommand).toBe("npm run start");
    expect(config.ci?.collect?.numberOfRuns).toBeGreaterThanOrEqual(1);
  });

  it("enforces PRD §7.5 performance, accessibility, and vitals budgets", () => {
    const assertions = config.ci?.assert?.assertions ?? {};

    expect(assertions["categories:performance"]?.[1]?.minScore).toBeGreaterThanOrEqual(0.9);
    expect(assertions["categories:accessibility"]?.[1]?.minScore).toBe(1);
    expect(assertions["largest-contentful-paint"]?.[1]?.maxNumericValue).toBeLessThanOrEqual(
      2000,
    );
    expect(assertions["cumulative-layout-shift"]?.[1]?.maxNumericValue).toBeLessThanOrEqual(
      0.1,
    );
    expect(assertions["total-blocking-time"]?.[1]?.maxNumericValue).toBeLessThanOrEqual(200);
  });

  it("wires the lighthouse npm script to lhci autorun", () => {
    const pkg = readJson<{ scripts?: Record<string, string>; devDependencies?: Record<string, string> }>(
      "package.json",
    );
    expect(pkg.scripts?.lighthouse).toBe("lhci autorun");
    expect(pkg.devDependencies?.["@lhci/cli"]).toBe("0.18.0");
  });
});
