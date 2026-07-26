import "server-only";

import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { getDeploymentEnvStatus } from "@/lib/env";
import type { Database } from "@/lib/supabase/types";

const missingPublicEnvMessage =
  "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in your environment.";

const missingSecretEnvMessage =
  "Supabase admin access is not configured. Set SUPABASE_SECRET_KEY in your server environment.";

export function isSupabaseConfigured(): boolean {
  return getDeploymentEnvStatus().publicSupabaseConfigured;
}

export function isSupabaseAdminConfigured(): boolean {
  return getDeploymentEnvStatus().adminSupabaseConfigured;
}

export function getPublicSupabaseEnv(): { publishableKey: string; url: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new Error(missingPublicEnvMessage);
  }

  return { publishableKey, url };
}

function getSecretSupabaseEnv(): { secretKey: string; url: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secretKey) {
    throw new Error(missingSecretEnvMessage);
  }

  return { secretKey, url };
}

export async function createSupabaseServerClient() {
  const { publishableKey, url } = getPublicSupabaseEnv();
  const cookieStore = await cookies();

  return createServerClient<Database>(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, options, value }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Server Components cannot set cookies. Middleware and Route Handlers can.
        }
      }
    }
  });
}

export function createSupabaseAdminClient() {
  const { secretKey, url } = getSecretSupabaseEnv();

  return createClient<Database>(url, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });
}
