import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = fileURLToPath(new URL("../..", import.meta.url));

type Messages = Record<string, unknown>;

function loadMessages(locale: string): Messages {
  return JSON.parse(
    readFileSync(path.join(root, "messages", `${locale}.json`), "utf8"),
  ) as Messages;
}

function flattenMessages(messages: Messages, prefix = ""): Record<string, string> {
  const flat: Record<string, string> = {};

  for (const [key, value] of Object.entries(messages)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;

    if (typeof value === "string") {
      flat[fullKey] = value;
    } else if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      Object.assign(flat, flattenMessages(value as Messages, fullKey));
    } else {
      throw new Error(`Unsupported message value at ${fullKey}`);
    }
  }

  return flat;
}

const en = flattenMessages(loadMessages("en"));
const ar = flattenMessages(loadMessages("ar"));

describe("message files", () => {
  it("have deep key parity between en and ar", () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(ar).sort());
  });

  it("contain no empty values", () => {
    for (const [locale, messages] of [
      ["en", en],
      ["ar", ar],
    ] as const) {
      for (const [key, value] of Object.entries(messages)) {
        expect(value.trim(), `${locale}:${key}`).not.toBe("");
      }
    }
  });

  it("contain no TODO placeholders", () => {
    for (const [locale, messages] of [
      ["en", en],
      ["ar", ar],
    ] as const) {
      for (const [key, value] of Object.entries(messages)) {
        expect(value, `${locale}:${key}`).not.toMatch(/^TODO|TODO:/);
      }
    }
  });

  it("have Arabic-script characters in every Arabic value", () => {
    for (const [key, value] of Object.entries(ar)) {
      expect(value, `ar:${key}`).toMatch(/[\u0600-\u06FF]/);
    }
  });
});
