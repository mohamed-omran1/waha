import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = fileURLToPath(new URL("../..", import.meta.url));

const EVIDENCE = [
  { locale: "en", viewport: "390x844", width: 390, height: 844 },
  { locale: "en", viewport: "1440x900", width: 1440, height: 900 },
  { locale: "ar", viewport: "390x844", width: 390, height: 844 },
  { locale: "ar", viewport: "1440x900", width: 1440, height: 900 },
] as const;

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function readPngSize(filePath: string): { width: number; height: number } {
  const bytes = readFileSync(filePath);
  expect(bytes.subarray(0, 8).equals(PNG_SIGNATURE)).toBe(true);
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

describe("Gate 0 evidence pack", () => {
  it("commits en/ar screenshots at 390x844 and 1440x900", () => {
    for (const item of EVIDENCE) {
      const filePath = path.join(
        root,
        "docs",
        "evidence",
        "gate-0",
        item.locale,
        `${item.viewport}.png`,
      );
      expect(existsSync(filePath), filePath).toBe(true);
      expect(readPngSize(filePath)).toEqual({ width: item.width, height: item.height });
    }
  });

  it("includes the Gate 0 report and the T9 override report", () => {
    const report = readFileSync(path.join(root, "docs", "gate-0-report.md"), "utf8");
    expect(report).toMatch(/Build Gate 0/i);
    expect(report).toMatch(/ios-pwa-spike\.md/);

    const spike = readFileSync(path.join(root, "docs", "spikes", "ios-pwa-spike.md"), "utf8");
    expect(spike).toMatch(/overridden/i);
    expect(spike).toMatch(/deferred/i);
  });
});
