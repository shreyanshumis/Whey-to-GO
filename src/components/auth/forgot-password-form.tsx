"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { forgotPasswordAction, type ActionState } from "@/app/auth-actions";
import { FormStatus } from "@/components/auth/form-status";
import { TextField } from "@/components/auth/text-field";
import { forgotPasswordSchema, type ForgotPasswordInput } from "@/lib/auth/schemas";

const initialState: ActionState = { ok: false, message: "" };

export function ForgotPasswordForm() {
  const [state, setState] = useState<ActionState>(initialState);
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" }
  });

  const onSubmit: SubmitHandler<ForgotPasswordInput> = async (values) => {
    setState(await forgotPasswordAction(values));
  };

  return (
    <form className="space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
      <FormStatus message={state.message} ok={state.ok} />
      <TextField fieldName="email" label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[var(--lime)] px-5 text-sm font-black text-[var(--dark-button)] transition hover:bg-[#70c94d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Sending..." : "Send reset instructions"}
      </button>
    </form>
  );
}
