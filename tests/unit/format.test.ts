import { describe, expect, it } from "vitest";
import { formatDate, formatNumber, formatRelative } from "@/lib/i18n/format";

describe("formatNumber", () => {
  it("formats English numbers with Western digits", () => {
    expect(formatNumber(1234, { locale: "en" })).toBe("1,234");
  });

  it("formats Arabic numbers with Arabic-Indic digits and the U+066C group separator", () => {
    const formatted = formatNumber(1234, { locale: "ar", numeralStyle: "arabic_indic" });

    expect(formatted).toBe("١٬٢٣٤");
    expect(formatted).toContain("\u066c");
  });

  it("formats Arabic numbers with Western digits when requested", () => {
    expect(formatNumber(1234, { locale: "ar", numeralStyle: "western" })).toBe("1,234");
  });
});

describe("formatDate", () => {
  it("formats dates in the given locale", () => {
    const date = new Date("2026-12-16T12:00:00Z");

    expect(formatDate(date, { locale: "en", timeZone: "UTC" })).toBe("Dec 16, 2026");
  });

  it("uses Arabic-Indic digits when requested", () => {
    const formatted = formatDate(new Date("2026-12-16T12:00:00Z"), {
      locale: "ar",
      numeralStyle: "arabic_indic",
      timeZone: "UTC",
    });

    expect(formatted).toMatch(/[٠-٩]/);
  });
});

describe("formatRelative", () => {
  const now = new Date("2026-12-16T12:00:00Z");

  it("formats future times in English", () => {
    const inTwoHours = new Date("2026-12-16T14:00:00Z");

    expect(formatRelative(inTwoHours, { locale: "en", now })).toBe("in 2 hours");
  });

  it("formats past times in Arabic with Arabic-Indic digits", () => {
    const fiveMinutesAgo = new Date("2026-12-16T11:55:00Z");
    const formatted = formatRelative(fiveMinutesAgo, {
      locale: "ar",
      numeralStyle: "arabic_indic",
      now,
    });

    expect(formatted).toMatch(/[٠-٩]/);
  });
});
