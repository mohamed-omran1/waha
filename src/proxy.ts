import { createServerClient } from "@supabase/ssr";
import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";
import { getSupabasePublicConfig } from "./lib/supabase/config";

const handleI18nRouting = createMiddleware(routing);

const AUTH_RESPONSE_HEADERS = ["cache-control", "expires", "pragma"];

export default async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });
  const { url, anonKey } = getSupabasePublicConfig();

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options);
        });
        Object.entries(headers).forEach(([key, value]) => {
          supabaseResponse.headers.set(key, value);
        });
      },
    },
  });

  // Refresh the session before rendering so Server Components see a valid user.
  // Do not run code between createServerClient and getUser().
  await supabase.auth.getUser();

  const response = handleI18nRouting(request);

  // Carry refreshed auth cookies and no-store headers onto the i18n response.
  supabaseResponse.cookies.getAll().forEach((cookie) => {
    response.cookies.set(cookie);
  });
  AUTH_RESPONSE_HEADERS.forEach((name) => {
    const value = supabaseResponse.headers.get(name);
    if (value) {
      response.headers.set(name, value);
    }
  });

  return response;
}

export const config = {
  // Match all pathnames except for /api, /_next, /_vercel and files with a dot (e.g. favicon.ico).
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
