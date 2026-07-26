import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { SetupRequired } from "@/components/auth/setup-required";
import { getVerifiedUserId } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function ResetPasswordPage() {
  if (!isSupabaseConfigured()) {
    return <SetupRequired />;
  }

  const userId = await getVerifiedUserId();

  if (!userId) {
    redirect("/sign-in?message=reset-link");
  }

  return (
    <AuthCard
      title="Choose a new password"
      subtitle="Use a new password with at least 8 characters."
      footer={
        <Link className="text-[var(--ink)] underline underline-offset-4" href="/sign-in">
          Back to sign in
        </Link>
      }
    >
      <ResetPasswordForm />
    </AuthCard>
  );
}
