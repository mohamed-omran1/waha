import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = fileURLToPath(new URL("../..", import.meta.url));

type PackageJson = {
  engines?: Record<string, string>;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
};

const pkg = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8")) as PackageJson;
const deps = pkg.dependencies ?? {};
const devDeps = pkg.devDependencies ?? {};

describe("pinned toolchain", () => {
  it("pins next, react and react-dom to exact versions", () => {
    expect(deps.next).toBe("16.5.2");
    expect(deps.react).toBe("19.3.1");
    expect(deps["react-dom"]).toBe("19.3.1");
  });

  it("uses no caret/tilde range for next, react or react-dom", () => {
    for (const name of ["next", "react", "react-dom"]) {
      const version = deps[name];
      expect(version, name).toBeTruthy();
      expect(version.startsWith("^") || version.startsWith("~"), `${name} range`).toBe(false);
    }
  });

  it("pins the rest of the Phase 0 toolchain to exact versions", () => {
    expect(deps.next).toBe("16.5.2");
    expect(devDeps["tailwindcss"]).toBe("4.3.5");
    expect(devDeps["@tailwindcss/postcss"]).toBe("4.3.5");
    expect(devDeps["typescript"]).toBe("6.0.3");
    expect(devDeps["vitest"]).toBe("5.1.2");
    expect(devDeps["@playwright/test"]).toBe("1.66.0");
    expect(devDeps["eslint"]).toBe("10.17.0");
    expect(devDeps["prettier"]).toBe("3.10.3");
    expect(deps.zod).toBe("4.6.7");
    expect(devDeps["@lhci/cli"]).toBe("0.18.0");
    for (const [name, version] of [...Object.entries(deps), ...Object.entries(devDeps)]) {
      expect(version.startsWith("^") || version.startsWith("~"), `${name} range`).toBe(false);
    }
  });

  it("declares the supported Node range in engines", () => {
    expect(pkg.engines?.node).toBe(">=20.9.0");
  });

  it("pins the local Node major in .nvmrc", () => {
    const nvmrc = readFileSync(path.join(root, ".nvmrc"), "utf8");
    expect(nvmrc.trim()).toBe("26");
  });
});
