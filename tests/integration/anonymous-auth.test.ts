import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";

function requireEnv(name: "NEXT_PUBLIC_SUPABASE_URL" | "NEXT_PUBLIC_SUPABASE_ANON_KEY"): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Integration tests require ${name}. ` +
        "Start local Supabase and map it from `supabase status -o env`.",
    );
  }
  return value;
}

const supabaseUrl = requireEnv("NEXT_PUBLIC_SUPABASE_URL");
const supabaseAnonKey = requireEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY");

function createAnonClient() {
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

async function signInAnonymous(locale?: string) {
  const supabase = createAnonClient();
  const { data, error } = await supabase.auth.signInAnonymously(
    locale ? { options: { data: { locale } } } : undefined,
  );

  expect(error).toBeNull();
  expect(data.user?.is_anonymous).toBe(true);
  expect(data.session?.access_token).toBeTruthy();
  expect(data.user).not.toBeNull();

  return { supabase, user: data.user! };
}

describe("anonymous auth end-to-end (local Supabase)", () => {
  it("creates an anonymous session and provisions a default profile", async () => {
    const { supabase, user } = await signInAnonymous();

    const { data: profile, error } = await supabase
      .from("profiles")
      .select("id, locale, plan, is_founding_member")
      .eq("id", user.id)
      .single();

    expect(error).toBeNull();
    expect(profile).toEqual({
      id: user.id,
      locale: "en",
      plan: "free",
      is_founding_member: false,
    });
  });

  it("applies a supported locale hint and ignores unsupported values", async () => {
    const arabic = await signInAnonymous("ar");
    const { data: arabicProfile } = await arabic.supabase
      .from("profiles")
      .select("locale")
      .eq("id", arabic.user.id)
      .single();
    expect(arabicProfile?.locale).toBe("ar");

    const fallback = await signInAnonymous("fr");
    const { data: fallbackProfile } = await fallback.supabase
      .from("profiles")
      .select("locale")
      .eq("id", fallback.user.id)
      .single();
    expect(fallbackProfile?.locale).toBe("en");
  });

  it("isolates anonymous users with RLS and least-privilege grants", async () => {
    const alice = await signInAnonymous();
    const bob = await signInAnonymous("ar");

    const { data: crossRead, error: crossReadError } = await alice.supabase
      .from("profiles")
      .select("id")
      .eq("id", bob.user.id);
    expect(crossReadError).toBeNull();
    expect(crossRead).toEqual([]);

    const { data: crossUpdate, error: crossUpdateError } = await alice.supabase
      .from("profiles")
      .update({ locale: "en" })
      .eq("id", bob.user.id)
      .select("id");
    expect(crossUpdateError).toBeNull();
    expect(crossUpdate).toEqual([]);

    const { data: ownUpdate, error: ownUpdateError } = await alice.supabase
      .from("profiles")
      .update({ locale: "ar" })
      .eq("id", alice.user.id)
      .select("locale");
    expect(ownUpdateError).toBeNull();
    expect(ownUpdate).toEqual([{ locale: "ar" }]);

    const { error: planUpdateError } = await alice.supabase
      .from("profiles")
      .update({ plan: "plus" })
      .eq("id", alice.user.id);
    expect(planUpdateError).not.toBeNull();
    expect(planUpdateError?.code).toBe("42501");

    const { data: bobProfile } = await bob.supabase
      .from("profiles")
      .select("locale, plan")
      .eq("id", bob.user.id)
      .single();
    expect(bobProfile).toEqual({ locale: "ar", plan: "free" });
  });

  it("round-trips the anonymous session through @supabase/ssr cookies", async () => {
    const jar = new Map<string, string>();
    const cookieOptions = new Map<string, Record<string, unknown>>();
    const responseHeaders: Record<string, string> = {};

    const writer = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll: () => [...jar].map(([name, value]) => ({ name, value })),
        setAll: (cookiesToSet, headers) => {
          for (const [key, headerValue] of Object.entries(headers)) {
            responseHeaders[key.toLowerCase()] = headerValue;
          }
          for (const { name, value, options } of cookiesToSet) {
            if (value) {
              jar.set(name, value);
            } else {
              jar.delete(name);
            }
            cookieOptions.set(name, options as Record<string, unknown>);
          }
        },
      },
    });

    const { data, error } = await writer.auth.signInAnonymously({
      options: { data: { locale: "ar" } },
    });

    expect(error).toBeNull();
    expect(data.user?.is_anonymous).toBe(true);
    expect(jar.size).toBeGreaterThan(0);

    const authCookie = [...cookieOptions.entries()].find(
      ([name]) => name.startsWith("sb-") && !name.includes("code-verifier"),
    );
    expect(authCookie).toBeDefined();
    expect(authCookie?.[1].httpOnly).toBe(false);
    expect(authCookie?.[1].sameSite).toBe("lax");
    expect(authCookie?.[1].path).toBe("/");
    expect(responseHeaders["cache-control"]).toContain("no-store");

    const reader = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll: () => [...jar].map(([name, value]) => ({ name, value })),
        setAll: () => {},
      },
    });

    const { data: userData, error: userError } = await reader.auth.getUser();
    expect(userError).toBeNull();
    expect(userData.user?.id).toBe(data.user?.id);
    expect(userData.user?.is_anonymous).toBe(true);

    const { data: profile, error: profileError } = await reader
      .from("profiles")
      .select("locale")
      .eq("id", data.user!.id)
      .single();
    expect(profileError).toBeNull();
    expect(profile?.locale).toBe("ar");
  });
});
