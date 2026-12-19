import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = fileURLToPath(new URL("../..", import.meta.url));

type PackageJson = { scripts?: Record<string, string> };

function readJson<T>(relativePath: string): T {
  return JSON.parse(readFileSync(path.join(root, relativePath), "utf8")) as T;
}

function steps(script: string | undefined): string[] {
  return (script ?? "")
    .split("&&")
    .map((step) => step.trim())
    .filter(Boolean);
}

describe("Gate 0 verification scripts", () => {
  const pkg = readJson<PackageJson>("package.json");

  it("defines a test:db script that runs the pgTAP suite", () => {
    expect(pkg.scripts?.["test:db"]).toBe("supabase test db");
  });

  it("chains lint, typecheck, unit, db, integration, e2e and lighthouse in verify", () => {
    expect(steps(pkg.scripts?.verify)).toEqual([
      "npm run lint:logical",
      "npm run lint",
      "npm run typecheck",
      "npm run test",
      "npm run test:db",
      "npm run test:integration",
      "npm run test:e2e",
      "npm run lighthouse",
    ]);
  });

  it("keeps a static verify path that needs no local Supabase", () => {
    expect(steps(pkg.scripts?.["verify:static"])).toEqual([
      "npm run lint:logical",
      "npm run lint",
      "npm run typecheck",
      "npm run test",
      "npm run build",
    ]);
  });

  it("wires the gate evidence capture script", () => {
    expect(pkg.scripts?.["capture:gate-evidence"]).toBe(
      "node scripts/capture-gate-evidence.mjs",
    );
  });
});
