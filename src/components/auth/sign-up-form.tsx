"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { signUpAction, type ActionState } from "@/app/auth-actions";
import { FormStatus } from "@/components/auth/form-status";
import { TextField } from "@/components/auth/text-field";
import { signUpSchema, type SignUpInput } from "@/lib/auth/schemas";

const initialState: ActionState = { ok: false, message: "" };

export function SignUpForm() {
  const [state, setState] = useState<ActionState>(initialState);
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register
  } = useForm<SignUpInput>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { analyticsConsent: false, email: "", password: "" }
  });

  const onSubmit: SubmitHandler<SignUpInput> = async (values) => {
    setState(await signUpAction(values));
  };

  return (
    <form className="space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
      <FormStatus details={state.details} message={state.message} ok={state.ok} title={state.title} />
      <TextField fieldName="email" label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
      <TextField fieldName="password" label="Password" type="password" autoComplete="new-password" error={errors.password?.message} {...register("password")} />
      <label className="checkbox-row flex cursor-pointer items-start gap-3 rounded-2xl border border-[var(--border)] bg-white p-4 text-sm font-bold leading-6 text-[var(--muted)]">
        <input type="checkbox" className="mt-1 size-4 accent-[var(--lime)]" {...register("analyticsConsent")} />
        <span>Help improve WTG with privacy-aware analytics. We do not send names, emails, workout notes, body measurements, or private health details.</span>
      </label>
      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[var(--lime)] px-5 text-sm font-black text-[var(--dark-button)] transition hover:bg-[#70c94d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Creating account..." : "Create account"}
      </button>
    </form>
  );
}
