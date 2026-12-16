import { createRequire } from "node:module";
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// eslint-config-next bundles eslint-plugin-react pinned for the current ESLint
// release. Resolve that copy so we can enable react/jsx-no-literals without
// duplicating the plugin as a direct dependency with an incompatible peer range.
const requireFromRoot = createRequire(import.meta.url);
const requireFromNext = createRequire(requireFromRoot.resolve("eslint-config-next"));
const reactPlugin = requireFromNext("eslint-plugin-react");

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/app/**/*.{ts,tsx}", "src/components/**/*.{ts,tsx}"],
    plugins: { react: reactPlugin },
    rules: {
      "react/jsx-no-literals": "error",
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "coverage/**",
    "playwright-report/**",
    "test-results/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
