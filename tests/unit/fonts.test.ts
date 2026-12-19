import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = fileURLToPath(new URL("../..", import.meta.url));
const fontsModulePath = path.join(root, "src/lib/fonts.ts");
const fontsSource = readFileSync(fontsModulePath, "utf8");
const fontsCode = fontsSource.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");

function collectFiles(directory: string, extension: string): string[] {
  const results: string[] = [];
  for (const name of readdirSync(directory)) {
    if (["node_modules", ".next", "out", "build", "coverage"].includes(name)) {
      continue;
    }
    const entry = path.join(directory, name);
    if (statSync(entry).isDirectory()) {
      results.push(...collectFiles(entry, extension));
    } else if (entry.endsWith(extension)) {
      results.push(entry);
    }
  }
  return results;
}

describe("self-hosted fonts", () => {
  it("declares at least one next/font/local source", () => {
    const paths = [...fontsCode.matchAll(/path:\s*["']([^"']+)["']/g)].map((match) => match[1]);
    expect(paths.length).toBeGreaterThanOrEqual(4);
  });

  it("every next/font/local src path exists on disk", () => {
    const paths = [...fontsCode.matchAll(/path:\s*["']([^"']+)["']/g)].map((match) => match[1]);
    for (const sourcePath of paths) {
      const resolved = path.resolve(path.dirname(fontsModulePath), sourcePath);
      expect(existsSync(resolved), `missing font file: ${sourcePath}`).toBe(true);
    }
  });

  it("every local font declares display: 'swap'", () => {
    const localFontCalls = (fontsCode.match(/localFont\(/g) ?? []).length;
    const swapDeclarations = (fontsCode.match(/display:\s*["']swap["']/g) ?? []).length;
    expect(localFontCalls).toBeGreaterThan(0);
    expect(swapDeclarations).toBe(localFontCalls);
  });

  it("uses next/font/local, never next/font/google or remote stylesheets", () => {
    const sourceFiles = collectFiles(path.join(root, "src"), ".ts")
      .concat(collectFiles(path.join(root, "src"), ".tsx"))
      .concat(collectFiles(path.join(root, "src"), ".css"));
    for (const file of sourceFiles) {
      const contents = readFileSync(file, "utf8");
      expect(contents, path.relative(root, file)).not.toMatch(/next\/font\/google/);
      expect(contents, path.relative(root, file)).not.toContain("fonts.googleapis.com");
      expect(contents, path.relative(root, file)).not.toMatch(/@import\s+url\(\s*["']?https?:/);
      expect(contents, path.relative(root, file)).not.toMatch(/@import\s+["']https?:/);
    }
  });

  it("keeps font files self-hosted under public/fonts", () => {
    const fontFiles = readdirSync(path.join(root, "public/fonts")).filter((name) =>
      name.endsWith(".woff2"),
    );
    expect(fontFiles.length).toBeGreaterThanOrEqual(6);
    const referenced = new Set(
      [...fontsCode.matchAll(/path:\s*["']([^"']+)["']/g)].map((match) => path.basename(match[1])),
    );
    for (const file of referenced) {
      expect(fontFiles).toContain(file);
    }
  });

  it("keeps static OG font copies and licences under public/fonts/og", () => {
    const ogDir = path.join(root, "public/fonts/og");
    for (const file of [
      "fraunces-latin-700.ttf",
      "manrope-latin-500.ttf",
      "noto-naskh-arabic-700.ttf",
      "noto-sans-arabic-400.ttf",
      "OFL-Fraunces.txt",
      "OFL-Manrope.txt",
      "OFL-NotoNaskhArabic.txt",
      "OFL-NotoSansArabic.txt",
    ]) {
      expect(existsSync(path.join(ogDir, file)), file).toBe(true);
    }
    expect(readFileSync(path.join(root, "docs/fonts.md"), "utf8")).toContain("public/fonts/og");
  });
});
