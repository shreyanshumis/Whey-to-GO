import type { ReactNode } from "react";
import { AnalyticsProvider } from "@/components/analytics/analytics-provider";
import { AppShell } from "@/components/app/app-shell";
import { SetupRequired } from "@/components/auth/setup-required";
import { requireVerifiedUserId } from "@/lib/auth/session";
import { createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";

type ProtectedAppLayoutProps = {
  children: ReactNode;
};

export const dynamic = "force-dynamic";

export default async function ProtectedAppLayout({ children }: ProtectedAppLayoutProps) {
  if (!isSupabaseConfigured()) {
    return <SetupRequired />;
  }

  const userId = await requireVerifiedUserId();
  const supabase = await createSupabaseServerClient();
  const { data: profile } = await supabase.from("profiles").select("analytics_consent").eq("id", userId).maybeSingle();

  return (
    <AnalyticsProvider consent={Boolean(profile?.analytics_consent)} distinctId={userId}>
      <AppShell>{children}</AppShell>
    </AnalyticsProvider>
  );
}
