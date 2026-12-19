import type { AppLocale } from "@/i18n/routing";

/**
 * Build-time copy status for locales awaiting founder human review.
 * Arabic is marked pending-review until that review is recorded; see
 * docs/copy-review.md.
 */
export const PENDING_REVIEW_LOCALES = ["ar"] as const satisfies readonly AppLocale[];

export type CopyStatus = "pending-review" | "reviewed";

export function copyStatusForLocale(locale: AppLocale): CopyStatus {
  return (PENDING_REVIEW_LOCALES as readonly AppLocale[]).includes(locale)
    ? "pending-review"
    : "reviewed";
}
