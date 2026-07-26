import "server-only";

import * as Sentry from "@sentry/nextjs";

type SafeServerLogContext = {
  action: string;
  reason?: string;
  route?: string;
};

export function logServerError(error: unknown, context: SafeServerLogContext): void {
  if (!process.env.NEXT_PUBLIC_SENTRY_DSN) {
    return;
  }

  Sentry.withScope((scope) => {
    scope.setTag("action", context.action);

    if (context.route) {
      scope.setTag("route", context.route);
    }

    if (context.reason) {
      scope.setContext("safe_failure", {
        reason: context.reason
      });
    }

    Sentry.captureException(error instanceof Error ? error : new Error("Server operation failed"));
  });
}
