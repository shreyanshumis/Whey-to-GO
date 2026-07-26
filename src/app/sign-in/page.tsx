import Link from "next/link";
import { redirect } from "next/navigation";
import type { ActionState } from "@/app/auth-actions";
import { AuthCard } from "@/components/auth/auth-card";
import { GoogleOAuthButton } from "@/components/auth/google-oauth-button";
import { SetupRequired } from "@/components/auth/setup-required";
import { SignInForm } from "@/components/auth/sign-in-form";
import { getVerifiedUserId } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type SignInPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function getInitialState(searchParams: Record<string, string | string[] | undefined>): ActionState | undefined {
  const message = searchParams.message;
  const oauth = searchParams.oauth;

  if (message === "check-email") {
    return { ok: true, message: "Check your email for the next step. You can sign in after your account is ready." };
  }

  if (message === "reset-link") {
    return { ok: false, message: "Open your password reset link again to continue." };
  }

  if (oauth === "cancelled") {
    return {
      ok: false,
      message: "Google sign-in was cancelled. No account changes were made. Try again when you are ready.",
      title: "Sign-in cancelled"
    };
  }

  if (oauth === "unavailable") {
    return {
      ok: false,
      message: "Google sign-in is not available yet. You can use email and password below, or ask the site owner to check the Google provider setup.",
      title: "Google sign-in needs attention"
    };
  }

  if (oauth === "failed") {
    return {
      ok: false,
      message: "Google could not finish signing you in. Please try once more. If it happens again, use email sign-in for now.",
      title: "Google sign-in did not finish"
    };
  }

  return undefined;
}

export default async function SignInPage({ searchParams }: SignInPageProps) {
  const params = await searchParams;

  if (!isSupabaseConfigured()) {
    return <SetupRequired />;
  }

  const userId = await getVerifiedUserId();

  if (userId) {
    redirect("/app");
  }

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Sign in to see today's workout and keep your progress moving."
      footer={
        <>
          New here?{" "}
          <Link className="text-[var(--ink)] underline underline-offset-4" href="/sign-up">
            Create an account
          </Link>
          <span className="mx-2">·</span>
          <Link className="text-[var(--ink)] underline underline-offset-4" href="/forgot-password">
            Forgot password?
          </Link>
        </>
      }
    >
      <GoogleOAuthButton />
      <div className="my-6 flex items-center gap-3" aria-hidden="true">
        <span className="h-px flex-1 bg-[var(--border)]" />
        <span className="text-xs font-black uppercase tracking-widest text-[var(--muted)]">or use email</span>
        <span className="h-px flex-1 bg-[var(--border)]" />
      </div>
      <SignInForm initialState={getInitialState(params)} />
    </AuthCard>
  );
}
