import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";

function safeNextPath(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return "/app";
  }

  return value;
}

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = safeNextPath(url.searchParams.get("next"));
  const providerError = url.searchParams.get("error");

  if (!isSupabaseConfigured()) {
    return NextResponse.redirect(new URL("/sign-in?setup=required", url.origin));
  }

  if (providerError) {
    const reason = providerError === "access_denied" ? "cancelled" : "failed";
    return NextResponse.redirect(new URL(`/sign-in?oauth=${reason}`, url.origin));
  }

  if (code) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(new URL(next, url.origin));
    }

    console.warn("[WTG auth] OAuth callback session exchange failed.", {
      code: error.code,
      status: error.status
    });
  }

  return NextResponse.redirect(new URL("/sign-in?oauth=failed", url.origin));
}
