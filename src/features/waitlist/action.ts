"use server";

import { headers } from "next/headers";
import {
  isHoneypotFilled,
  parseWaitlistSignup,
  type WaitlistFormState,
} from "./schema";
import { hashClientIp, recordWaitlistAttempt, requestWaitlistSignup } from "./service";

function firstHeaderValue(value: string | null): string {
  if (!value) return "";
  return value.split(",")[0]?.trim() ?? "";
}

async function clientIp(): Promise<string> {
  const requestHeaders = await headers();
  const realIp = firstHeaderValue(requestHeaders.get("x-real-ip"));
  if (realIp) return realIp;

  const forwarded = firstHeaderValue(requestHeaders.get("x-forwarded-for"));
  if (forwarded) return forwarded;

  return "unknown";
}

export async function submitWaitlist(
  _previousState: WaitlistFormState,
  formData: FormData,
): Promise<WaitlistFormState> {
  const raw = {
    email: formData.get("email"),
    locale: formData.get("locale"),
    consent: formData.get("consent") === "true" || formData.get("consent") === "on",
    website: typeof formData.get("website") === "string" ? formData.get("website") : "",
  };

  const parsed = parseWaitlistSignup(raw);

  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const field = issue?.path[0];

    if (issue?.message === "invalid_email" || field === "email") {
      return { status: "error", error: "invalid_email" };
    }

    if (issue?.message === "consent_required" || field === "consent") {
      return { status: "error", error: "consent_required" };
    }

    return { status: "error", error: "generic" };
  }

  if (isHoneypotFilled(parsed.data)) {
    return { status: "success" };
  }

  try {
    const ipHash = hashClientIp(await clientIp());
    const allowed = await recordWaitlistAttempt(ipHash);

    if (!allowed) {
      return { status: "error", error: "rate_limited" };
    }

    await requestWaitlistSignup({
      email: parsed.data.email,
      locale: parsed.data.locale,
    });

    return { status: "success" };
  } catch {
    console.error("[waitlist] Signup request failed.");
    return { status: "error", error: "generic" };
  }
}
