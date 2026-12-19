"use server";

import type { ConfirmFormState } from "./schema";
import { confirmWaitlistToken } from "./service";

export async function confirmWaitlistSignup(
  _previousState: ConfirmFormState,
  formData: FormData,
): Promise<ConfirmFormState> {
  const token = formData.get("token");

  try {
    const result = await confirmWaitlistToken(typeof token === "string" ? token : "");
    if (result === "confirmed") return { status: "confirmed" };
    if (result === "expired") return { status: "expired" };
    return { status: "invalid" };
  } catch {
    console.error("[waitlist] Confirmation request failed.");
    return { status: "error" };
  }
}
