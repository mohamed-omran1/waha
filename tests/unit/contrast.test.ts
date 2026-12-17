import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { WCAG_AA_MINIMUM, contrastPairs, type ContrastRole } from "@/lib/design/tokens";

const root = fileURLToPath(new URL("../..", import.meta.url));
const globalsCss = readFileSync(path.join(root, "src/app/globals.css"), "utf8");

function relativeLuminance(hex: string): number {
  const value = hex.replace("#", "");
  const channels = [0, 2, 4].map((offset) => {
    const channel = parseInt(value.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrastRatio(foreground: string, background: string): number {
  const lighter = Math.max(relativeLuminance(foreground), relativeLuminance(background));
  const darker = Math.min(relativeLuminance(foreground), relativeLuminance(background));
  return (lighter + 0.05) / (darker + 0.05);
}

function minimumFor(role: ContrastRole): number {
  return role === "body"
    ? WCAG_AA_MINIMUM.body
    : role === "large"
      ? WCAG_AA_MINIMUM.large
      : WCAG_AA_MINIMUM.ui;
}

describe("design token contrast", () => {
  it("documents at least one pair for every role", () => {
    const roles = new Set(contrastPairs.map((pair) => pair.role));
    expect(roles.has("body")).toBe(true);
    expect(roles.has("large")).toBe(true);
    expect(roles.has("ui")).toBe(true);
  });

  it("keeps every tested hex value in globals.css (no token drift)", () => {
    const css = globalsCss.toLowerCase();
    for (const pair of contrastPairs) {
      expect(css, `${pair.name} foreground ${pair.foreground}`).toContain(
        pair.foreground.toLowerCase(),
      );
      expect(css, `${pair.name} background ${pair.background}`).toContain(
        pair.background.toLowerCase(),
      );
    }
  });

  for (const pair of contrastPairs) {
    const minimum = minimumFor(pair.role);
    const ratio = contrastRatio(pair.foreground, pair.background);

    it(`${pair.name} >= ${minimum}:1 (actual ${ratio.toFixed(2)}:1)`, () => {
      expect(ratio).toBeGreaterThanOrEqual(minimum);
    });
  }
});
