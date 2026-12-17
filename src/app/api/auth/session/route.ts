import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json(
        { authenticated: false, user: null, profile: null },
        { status: 401, headers: NO_STORE_HEADERS },
      );
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("locale, timezone, week_start, weekend_days, numeral_style")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) {
      return NextResponse.json(
        {
          authenticated: true,
          user: { id: user.id, isAnonymous: Boolean(user.is_anonymous) },
          profile: null,
        },
        { status: 500, headers: NO_STORE_HEADERS },
      );
    }

    return NextResponse.json(
      {
        authenticated: true,
        user: {
          id: user.id,
          isAnonymous: Boolean(user.is_anonymous),
        },
        profile,
      },
      { headers: NO_STORE_HEADERS },
    );
  } catch {
    return NextResponse.json(
      { error: "auth_unavailable" },
      { status: 500, headers: NO_STORE_HEADERS },
    );
  }
}
