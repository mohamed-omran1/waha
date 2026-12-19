import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { parse } from "yaml";
import { describe, expect, it } from "vitest";

const root = fileURLToPath(new URL("../..", import.meta.url));
const ciPath = path.join(root, ".github", "workflows", "ci.yml");
const nightlyPath = path.join(root, ".github", "workflows", "e2e-nightly.yml");

const ciText = readFileSync(ciPath, "utf8");
const nightlyText = readFileSync(nightlyPath, "utf8");
const ci = parse(ciText);
const nightly = parse(nightlyText);

type Step = { run?: string; uses?: string };
type Job = { steps?: Step[] };
type Workflow = {
  on?: Record<string, unknown>;
  concurrency?: { "cancel-in-progress"?: boolean };
  jobs?: Record<string, Job>;
};

const ciWorkflow = ci as Workflow;
const nightlyWorkflow = nightly as Workflow;

function runCommands(job: Job | undefined): string[] {
  return (job?.steps ?? []).map((step) => step.run ?? "").filter(Boolean);
}

describe("PR CI workflow (.github/workflows/ci.yml)", () => {
  it("runs on pull_request", () => {
    expect(Object.keys(ciWorkflow.on ?? {})).toContain("pull_request");
  });

  it("cancels in-progress runs on the same ref", () => {
    expect(ciWorkflow.concurrency?.["cancel-in-progress"]).toBe(true);
  });

  it("defines the required lint, typecheck, unit, db, build, e2e and lighthouse jobs", () => {
    expect(Object.keys(ciWorkflow.jobs ?? {})).toEqual(
      expect.arrayContaining(["lint", "typecheck", "unit", "db", "build", "e2e", "lighthouse"]),
    );
  });

  it("runs Supabase pgTAP and auth/waitlist integration tests in the db job", () => {
    const steps = ciWorkflow.jobs?.db?.steps ?? [];
    expect(steps.some((step) => step.uses?.startsWith("supabase/setup-cli@"))).toBe(true);
    expect(steps.some((step) => step.uses?.startsWith("actions/setup-node@"))).toBe(true);
    const commands = runCommands(ciWorkflow.jobs?.db).join("\n");
    expect(commands).toContain("npm ci");
    expect(commands).toContain("supabase start");
    expect(commands).toContain("supabase test db");
    expect(commands).toContain("supabase status -o env");
    expect(commands).toContain("NEXT_PUBLIC_SUPABASE_URL");
    expect(commands).toContain("NEXT_PUBLIC_SUPABASE_ANON_KEY");
    expect(commands).toContain('SUPABASE_SERVICE_ROLE_KEY="$SERVICE_ROLE_KEY"');
    expect(commands).toContain("npm run test:integration");
  });

  it("starts local Supabase and maps its env in the e2e job", () => {
    const steps = ciWorkflow.jobs?.e2e?.steps ?? [];
    expect(steps.some((step) => step.uses?.startsWith("supabase/setup-cli@"))).toBe(true);
    const commands = runCommands(ciWorkflow.jobs?.e2e).join("\n");
    expect(commands).toContain("supabase start");
    expect(commands).toContain("supabase status -o env");
    expect(commands).toContain("NEXT_PUBLIC_SUPABASE_URL");
    expect(commands).toContain("NEXT_PUBLIC_SUPABASE_ANON_KEY");
    expect(commands).toContain("SUPABASE_SERVICE_ROLE_KEY=$SERVICE_ROLE_KEY");
  });

  it("maps NEXT_PUBLIC_SITE_URL for production builds", () => {
    const env = (ciWorkflow as Workflow & { env?: Record<string, string> }).env;
    expect(env?.NEXT_PUBLIC_SITE_URL).toBe("http://localhost:3000");
  });

  it("runs Lighthouse against the production build on every PR", () => {
    const commands = runCommands(ciWorkflow.jobs?.lighthouse).join("\n");
    expect(commands).toContain("supabase start");
    expect(commands).toContain("SUPABASE_SERVICE_ROLE_KEY=$SERVICE_ROLE_KEY");
    expect(commands).toContain("npm run build");
    expect(commands).toContain("npm run lighthouse");
  });

  it("runs Vitest with coverage in the unit job", () => {
    expect(runCommands(ciWorkflow.jobs?.unit).join("\n")).toMatch(/coverage/);
  });

  it("runs only the chromium project in the e2e job", () => {
    const commands = runCommands(ciWorkflow.jobs?.e2e).join("\n");
    expect(commands).toContain("playwright install --with-deps chromium");
    expect(commands).toContain("playwright test --project=chromium");
  });

  it("never installs or runs webkit", () => {
    expect(ciText.toLowerCase()).not.toContain("webkit");
  });
});

describe("nightly / release E2E workflow (.github/workflows/e2e-nightly.yml)", () => {
  it("is triggered by schedule and release", () => {
    const triggers = Object.keys(nightlyWorkflow.on ?? {});
    expect(triggers).toEqual(expect.arrayContaining(["schedule", "release"]));
  });

  it("installs both chromium and webkit", () => {
    const commands = runCommands(nightlyWorkflow.jobs?.e2e).join("\n");
    expect(commands).toContain("playwright install --with-deps chromium webkit");
  });

  it("runs the full suite across both projects", () => {
    const commands = runCommands(nightlyWorkflow.jobs?.e2e).join("\n");
    expect(commands).toContain("--project=chromium --project=webkit");
  });

  it("starts local Supabase and maps its env before running the full suite", () => {
    const steps = nightlyWorkflow.jobs?.e2e?.steps ?? [];
    expect(steps.some((step) => step.uses?.startsWith("supabase/setup-cli@"))).toBe(true);
    const commands = runCommands(nightlyWorkflow.jobs?.e2e).join("\n");
    expect(commands).toContain("supabase start");
    expect(commands).toContain("supabase status -o env");
    expect(commands).toContain("NEXT_PUBLIC_SUPABASE_URL");
    expect(commands).toContain("NEXT_PUBLIC_SUPABASE_ANON_KEY");
    expect(commands).toContain("SUPABASE_SERVICE_ROLE_KEY=$SERVICE_ROLE_KEY");
  });

  it("maps NEXT_PUBLIC_SITE_URL for the production build", () => {
    const env = (nightlyWorkflow as Workflow & { env?: Record<string, string> }).env;
    expect(env?.NEXT_PUBLIC_SITE_URL).toBe("http://localhost:3000");
  });

  it("uploads the HTML report as an artifact", () => {
    const steps = nightlyWorkflow.jobs?.e2e?.steps ?? [];
    const upload = steps.find((step) => step.uses?.startsWith("actions/upload-artifact"));
    expect(upload).toBeDefined();
    expect(JSON.stringify(upload)).toContain("playwright-report");
  });
});

describe("Playwright project config (playwright.config.ts)", () => {
  const configText = readFileSync(path.join(root, "playwright.config.ts"), "utf8");

  it("defines chromium and webkit projects running the same specs", () => {
    expect(configText).toMatch(/name:\s*"chromium"/);
    expect(configText).toMatch(/name:\s*"webkit"/);
  });

  it("does not skip or filter specs per browser", () => {
    expect(configText).not.toMatch(/testIgnore|testMatch|grep|test.skip/);
  });

  it("starts the production build in webServer", () => {
    expect(configText).toContain("npm run build && npm start");
  });
});
