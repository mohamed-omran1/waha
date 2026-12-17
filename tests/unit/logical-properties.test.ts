import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = fileURLToPath(new URL("../..", import.meta.url));
const script = path.join(root, "scripts/check-logical-properties.mjs");

function run(target: string) {
  return spawnSync(process.execPath, [script, target], {
    cwd: root,
    encoding: "utf8",
  });
}

describe("check-logical-properties script", () => {
  it("exits 0 on src/", () => {
    const result = run("src");
    expect(result.stderr).toBe("");
    expect(result.status).toBe(0);
  });

  it("exits 1 on the physical-classes fixture and reports the file", () => {
    const result = run("tests/fixtures/physical-classes.tsx");
    expect(result.status).toBe(1);
    const output = `${result.stdout}\n${result.stderr}`;
    expect(output).toContain("physical-classes.tsx");
    expect(output).toMatch(/ml-4|pr-2|left-0|text-left|border-l|rounded-r-lg/);
  });
});
