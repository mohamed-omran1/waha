#!/usr/bin/env node
/**
 * Fails when physical-direction utilities or CSS properties appear under the
 * scanned path. Layout and chrome must use CSS logical properties so Arabic
 * (RTL) mirrors automatically.
 *
 * Usage: node scripts/check-logical-properties.mjs [path]
 *   path defaults to "src". Exits 0 when clean, 1 when violations are found.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const target = process.argv[2] ?? "src";
const root = process.cwd();
const absoluteTarget = path.resolve(root, target);

const IGNORED_DIRECTORIES = new Set([
  "node_modules",
  ".next",
  "out",
  "build",
  "coverage",
  "playwright-report",
  "test-results",
]);
const CODE_EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"]);
const CSS_EXTENSIONS = new Set([".css"]);

/** Physical Tailwind utility checks, applied to the base utility of a token. */
const UTILITY_CHECKS = [
  { label: "margin-inline physical utility", pattern: /^-?m[lr]-/ },
  { label: "padding-inline physical utility", pattern: /^-?p[lr]-/ },
  { label: "inset physical utility", pattern: /^(?:left|right)-/ },
  { label: "text alignment physical utility", pattern: /^text-(?:left|right)$/ },
  { label: "physical border utility", pattern: /^border-[lr](?:$|-)/ },
  { label: "physical radius utility", pattern: /^rounded-[lr](?:$|-)/ },
  { label: "physical float/clear utility", pattern: /^(?:float|clear)-(?:left|right)$/ },
  { label: "physical transform origin utility", pattern: /^origin-(?:left|right)$/ },
];

/** Physical CSS declarations. */
const CSS_CHECKS = [
  {
    label: "margin/padding physical property",
    pattern: /\b(?:margin|padding)-(?:left|right)\s*:/g,
  },
  { label: "physical inset property", pattern: /(?:^|[;{\s])(?:left|right)\s*:/g },
  { label: "physical text-align value", pattern: /\btext-align\s*:\s*(?:left|right)\b/g },
  {
    label: "physical border property",
    pattern: /\bborder-(?:left|right)(?:-(?:width|style|color))?\s*:/g,
  },
  {
    label: "physical radius corner",
    pattern: /\bborder-(?:top|bottom)-(?:left|right)-radius\s*:/g,
  },
];

function walk(entry, files) {
  const info = statSync(entry);
  if (info.isDirectory()) {
    for (const name of readdirSync(entry)) {
      if (IGNORED_DIRECTORIES.has(name)) continue;
      walk(path.join(entry, name), files);
    }
    return;
  }
  const extension = path.extname(entry).toLowerCase();
  if (CODE_EXTENSIONS.has(extension) || CSS_EXTENSIONS.has(extension)) {
    files.push(entry);
  }
}

function lineOf(text, index) {
  let line = 1;
  for (let i = 0; i < index && i < text.length; i += 1) {
    if (text[i] === "\n") line += 1;
  }
  return line;
}

function checkUtilityToken(token) {
  // Strip variants (`md:`, `dark:`, `rtl:`, `[&:hover]:`) and `!` prefix.
  const base = token.split(":").pop().replace(/^!/, "");
  for (const check of UTILITY_CHECKS) {
    if (check.pattern.test(base)) {
      return check.label;
    }
  }
  return null;
}

function checkCode(text, file) {
  const violations = [];
  // Match single/double-quoted strings and template literals.
  const stringPattern = /(["'`])((?:\\.|(?!\1)[\s\S])*?)\1/g;
  let match;
  while ((match = stringPattern.exec(text)) !== null) {
    const content = match[2];
    const contentStart = match.index + 1;
    for (const rawToken of content.split(/\s+/)) {
      if (!rawToken) continue;
      const label = checkUtilityToken(rawToken);
      if (label) {
        violations.push({
          file,
          line: lineOf(text, contentStart),
          token: rawToken,
          label,
        });
      }
    }
  }
  return violations;
}

function checkCss(text, file) {
  const violations = [];
  for (const check of CSS_CHECKS) {
    check.pattern.lastIndex = 0;
    let match;
    while ((match = check.pattern.exec(text)) !== null) {
      violations.push({
        file,
        line: lineOf(text, match.index),
        token: match[0].trim(),
        label: check.label,
      });
    }
  }
  return violations;
}

let files = [];
if (statSync(absoluteTarget).isFile()) {
  files = [absoluteTarget];
} else {
  walk(absoluteTarget, files);
}

const violations = [];
for (const file of files) {
  const text = readFileSync(file, "utf8");
  const extension = path.extname(file).toLowerCase();
  const found = CSS_EXTENSIONS.has(extension) ? checkCss(text, file) : checkCode(text, file);
  violations.push(...found);
}

if (violations.length > 0) {
  console.error(
    `check-logical-properties: ${violations.length} physical-direction violation(s) found:`,
  );
  for (const violation of violations) {
    const relative = path.relative(root, violation.file);
    console.error(`  ${relative}:${violation.line}  ${violation.label} -> "${violation.token}"`);
  }
  console.error(
    "Use logical utilities instead (ms-/me-, ps-/pe-, start-/end-, text-start/text-end, border-s/border-e, rounded-s/rounded-e).",
  );
  process.exit(1);
}

console.log(
  `check-logical-properties: OK (${files.length} file(s) scanned, no physical utilities).`,
);
