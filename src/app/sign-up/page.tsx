import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { GoogleOAuthButton } from "@/components/auth/google-oauth-button";
import { SetupRequired } from "@/components/auth/setup-required";
import { SignUpForm } from "@/components/auth/sign-up-form";
import { getVerifiedUserId } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function SignUpPage() {
  if (!isSupabaseConfigured()) {
    return <SetupRequired />;
  }

  const userId = await getVerifiedUserId();

  if (userId) {
    redirect("/app");
  }

  return (
    <AuthCard
      title="Start with one small workout"
      subtitle="Create an account for guided beginner sessions, low-energy days, and simple progress."
      footer={
        <>
          Already have an account?{" "}
          <Link className="text-[var(--ink)] underline underline-offset-4" href="/sign-in">
            Sign in
          </Link>
        </>
      }
    >
      <GoogleOAuthButton />
      <p className="mt-3 text-center text-xs leading-5 text-[var(--muted)]">
        Google shares your basic profile and email with WTG. Your workout choices stay inside WTG.
      </p>
      <div className="my-6 flex items-center gap-3" aria-hidden="true">
        <span className="h-px flex-1 bg-[var(--border)]" />
        <span className="text-xs font-black uppercase tracking-widest text-[var(--muted)]">or create with email</span>
        <span className="h-px flex-1 bg-[var(--border)]" />
      </div>
      <SignUpForm />
    </AuthCard>
  );
}
