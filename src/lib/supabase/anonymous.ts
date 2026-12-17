import type { SupabaseClient, User } from "@supabase/supabase-js";
import type { AppLocale } from "@/i18n/routing";

let pendingAnonymousSignIn: Promise<User> | null = null;

/**
 * Ensures the visitor has a session. If not, creates an anonymous account in
 * the background with the active locale hint and returns the user.
 * Concurrent calls (e.g. React Strict Mode double-effects) share one request.
 */
export async function ensureAnonymousSession(
  supabase: SupabaseClient,
  locale: AppLocale,
): Promise<User> {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    return user;
  }

  if (!pendingAnonymousSignIn) {
    pendingAnonymousSignIn = (async () => {
      const { data, error } = await supabase.auth.signInAnonymously({
        options: { data: { locale } },
      });

      if (error) {
        throw error;
      }
      if (!data.user) {
        throw new Error("Anonymous sign-in returned no user.");
      }
      return data.user;
    })().finally(() => {
      pendingAnonymousSignIn = null;
    });
  }

  return pendingAnonymousSignIn;
}
