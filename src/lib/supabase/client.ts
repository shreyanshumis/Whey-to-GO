"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/lib/supabase/types";

const missingPublicEnvMessage =
  "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in your environment.";

function getPublicSupabaseEnv(): { publishableKey: string; url: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new Error(missingPublicEnvMessage);
  }

  return { publishableKey, url };
}

export function createSupabaseBrowserClient() {
  const { publishableKey, url } = getPublicSupabaseEnv();

  return createBrowserClient<Database>(url, publishableKey);
}
