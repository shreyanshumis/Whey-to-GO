"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { signInAction, type ActionState } from "@/app/auth-actions";
import { FormStatus } from "@/components/auth/form-status";
import { TextField } from "@/components/auth/text-field";
import { signInSchema, type SignInInput } from "@/lib/auth/schemas";

type SignInFormProps = {
  initialState?: ActionState;
};

const initialState: ActionState = { ok: false, message: "" };

export function SignInForm({ initialState: providedInitialState }: SignInFormProps) {
  const [state, setState] = useState<ActionState>(providedInitialState ?? initialState);
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register
  } = useForm<SignInInput>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" }
  });

  const onSubmit: SubmitHandler<SignInInput> = async (values) => {
    setState(await signInAction(values));
  };

  return (
    <form className="space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
      <FormStatus message={state.message} ok={state.ok} />
      <TextField fieldName="email" label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
      <TextField
        fieldName="password"
        label="Password"
        type="password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register("password")}
      />
      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[var(--lime)] px-5 text-sm font-black text-[var(--dark-button)] transition hover:bg-[#70c94d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
