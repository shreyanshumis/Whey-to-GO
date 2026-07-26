import "server-only";

import { z } from "zod";

const optionalUrlSchema = z.string().url().optional().or(z.literal(""));
const optionalSecretSchema = z.string().min(1).optional().or(z.literal(""));

const deploymentEnvSchema = z.object({
  EMAIL_FROM: optionalSecretSchema,
  NEXT_PUBLIC_POSTHOG_HOST: optionalUrlSchema,
  NEXT_PUBLIC_POSTHOG_KEY: optionalSecretSchema,
  NEXT_PUBLIC_SENTRY_DSN: optionalUrlSchema,
  NEXT_PUBLIC_SITE_URL: optionalUrlSchema,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: optionalSecretSchema,
  NEXT_PUBLIC_SUPABASE_URL: optionalUrlSchema,
  RESEND_API_KEY: optionalSecretSchema,
  SUPABASE_SECRET_KEY: optionalSecretSchema
});

export type DeploymentEnvStatus = {
  adminSupabaseConfigured: boolean;
  emailConfigured: boolean;
  issues: string[];
  monitoringConfigured: boolean;
  postHogConfigured: boolean;
  publicSupabaseConfigured: boolean;
  siteUrl: string;
};

function hasValue(value: string | undefined): boolean {
  return Boolean(value && value.trim().length > 0);
}

export function getDeploymentEnvStatus(): DeploymentEnvStatus {
  const parsed = deploymentEnvSchema.safeParse(process.env);
  const issues = parsed.success ? [] : parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`);

  return {
    adminSupabaseConfigured: hasValue(process.env.NEXT_PUBLIC_SUPABASE_URL) && hasValue(process.env.SUPABASE_SECRET_KEY),
    emailConfigured: hasValue(process.env.RESEND_API_KEY) && hasValue(process.env.EMAIL_FROM),
    issues,
    monitoringConfigured: hasValue(process.env.NEXT_PUBLIC_SENTRY_DSN),
    postHogConfigured: hasValue(process.env.NEXT_PUBLIC_POSTHOG_KEY) && hasValue(process.env.NEXT_PUBLIC_POSTHOG_HOST),
    publicSupabaseConfigured: hasValue(process.env.NEXT_PUBLIC_SUPABASE_URL) && hasValue(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY),
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  };
}
