import { z } from "zod";

export const WAITLIST_EMAIL_MAX_LENGTH = 254;

export const waitlistEmailSchema = z
  .string({ error: "invalid_email" })
  .trim()
  .toLowerCase()
  .max(WAITLIST_EMAIL_MAX_LENGTH, { error: "invalid_email" })
  .pipe(z.email({ error: "invalid_email" }));

export const waitlistLocaleSchema = z.enum(["en", "ar"], {
  error: "invalid_locale",
});

export const waitlistSignupSchema = z.object({
  email: waitlistEmailSchema,
  locale: waitlistLocaleSchema,
  consent: z.literal(true, { error: "consent_required" }),
  // Honeypot field: real visitors leave it empty; bots that fill it receive a
  // silent generic success without touching the database or email provider.
  website: z.string().optional().default(""),
});

export type WaitlistSignupInput = z.infer<typeof waitlistSignupSchema>;

export function parseWaitlistSignup(input: unknown) {
  return waitlistSignupSchema.safeParse(input);
}

export function isHoneypotFilled(input: { website?: string }): boolean {
  return typeof input.website === "string" && input.website.trim().length > 0;
}

export type WaitlistFormError =
  | "invalid_email"
  | "consent_required"
  | "rate_limited"
  | "generic";

export type WaitlistFormState =
  | { status: "idle" }
  | { status: "success" }
  | { status: "error"; error: WaitlistFormError };

export const INITIAL_WAITLIST_STATE: WaitlistFormState = { status: "idle" };

export type ConfirmFormState =
  | { status: "idle" }
  | { status: "confirmed" }
  | { status: "expired" }
  | { status: "invalid" }
  | { status: "error" };

export const INITIAL_CONFIRM_STATE: ConfirmFormState = { status: "idle" };
