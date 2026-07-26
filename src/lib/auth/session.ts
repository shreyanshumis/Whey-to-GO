import "server-only";

import { redirect } from "next/navigation";
import { createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";

export async function getVerifiedUserId(): Promise<string | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims.sub) {
    return null;
  }

  return data.claims.sub;
}

export async function requireVerifiedUserId(): Promise<string> {
  const userId = await getVerifiedUserId();

  if (!userId) {
    redirect("/sign-in");
  }

  return userId;
}
