import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { SetupRequired } from "@/components/auth/setup-required";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default function ForgotPasswordPage() {
  if (!isSupabaseConfigured()) {
    return <SetupRequired />;
  }

  return (
    <AuthCard
      title="Reset your password"
      subtitle="Enter your email and we will send reset instructions if an account exists."
      footer={
        <Link className="text-[var(--ink)] underline underline-offset-4" href="/sign-in">
          Back to sign in
        </Link>
      }
    >
      <ForgotPasswordForm />
    </AuthCard>
  );
}
