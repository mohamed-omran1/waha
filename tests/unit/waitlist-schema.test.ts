import { describe, expect, it } from "vitest";
import {
  INITIAL_WAITLIST_STATE,
  WAITLIST_EMAIL_MAX_LENGTH,
  isHoneypotFilled,
  parseWaitlistSignup,
  waitlistEmailSchema,
  waitlistSignupSchema,
} from "@/features/waitlist/schema";

describe("waitlist email schema", () => {
  it("trims and lowercases an email address", () => {
    expect(waitlistEmailSchema.parse("  Person@Example.COM ")).toBe("person@example.com");
  });

  it.each([
    "",
    "a@b",
    "a b@example.com",
    "not-an-email",
    "a@example",
    "a@example.c",
    `${"a".repeat(WAITLIST_EMAIL_MAX_LENGTH)}@example.com`,
  ])("rejects invalid email %s", (email) => {
    expect(waitlistEmailSchema.safeParse(email).success).toBe(false);
  });

  it("accepts common valid emails up to 254 characters", () => {
    expect(waitlistEmailSchema.safeParse("person+tag@example.co").success).toBe(true);
    const local = "a".repeat(WAITLIST_EMAIL_MAX_LENGTH - "@example.com".length);
    expect(waitlistEmailSchema.safeParse(`${local}@example.com`).success).toBe(true);
  });
});

describe("waitlist signup schema", () => {
  const valid = {
    email: "  Person@Example.COM ",
    locale: "en",
    consent: true,
    website: "",
  };

  it("normalizes the email and keeps a valid locale", () => {
    const result = waitlistSignupSchema.safeParse(valid);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("person@example.com");
      expect(result.data.locale).toBe("en");
    }
  });

  it("accepts Arabic locale", () => {
    expect(parseWaitlistSignup({ ...valid, locale: "ar" }).success).toBe(true);
  });

  it("requires explicit consent", () => {
    const falseConsent = parseWaitlistSignup({ ...valid, consent: false });
    expect(falseConsent.success).toBe(false);
    if (!falseConsent.success) {
      expect(falseConsent.error.issues[0]?.message).toBe("consent_required");
    }

    expect(parseWaitlistSignup({ ...valid, consent: "true" }).success).toBe(false);
  });

  it("rejects unsupported locales", () => {
    const result = parseWaitlistSignup({ ...valid, locale: "fr" });
    expect(result.success).toBe(false);
  });

  it("treats a filled honeypot as a silent no-op signal", () => {
    expect(isHoneypotFilled({ website: "https://spam.example" })).toBe(true);
    expect(isHoneypotFilled({ website: "   " })).toBe(false);
    expect(isHoneypotFilled({})).toBe(false);
    expect(parseWaitlistSignup({ ...valid, website: "filled" }).success).toBe(true);
  });

  it("starts from an idle form state", () => {
    expect(INITIAL_WAITLIST_STATE).toEqual({ status: "idle" });
  });
});
