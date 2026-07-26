# QA Checklist

Use this checklist before a production release. Test with real Supabase credentials only in a safe staging project.

## Desktop

- Landing page loads at `/`.
- Navigation links are reachable and visibly focused.
- Sign-up, sign-in, forgot-password, and reset-password forms show validation errors.
- Authenticated dashboard shows today's workout or a clear empty state.
- Workout player supports complete set, rest timer, skip, replacement, pause/resume, finish, and exit confirmation.
- Exercise library search and filters work.
- Exercise detail pages show instructions, mistakes, alternatives, and safety notes.
- Progress page charts have readable labels and textual summaries.
- Reminder settings save enable state, weekdays, local time, and email opt-in.
- Data controls export JSON and require typed confirmation before permanent account deletion.

## Mobile

- Layout works at 320px width.
- Bottom navigation items are reachable and at least 44px tall where practical.
- Forms do not overflow horizontally.
- Workout player controls remain visible and tappable.
- Dialogs fit the viewport and can be dismissed by their visible buttons.
- Exercise cards and progress charts remain readable.

## Slow Connection

- Database-backed routes show loading states.
- Failed Supabase queries show user-safe error states.
- Workout draft restore works after refresh.
- Finishing a workout shows a retryable error if save fails.
- Data export failures show a user-safe JSON error.

## Keyboard-Only

- Tab order follows visual order.
- Focus is visible on links, buttons, inputs, selects, and dialogs.
- Dialog actions can be reached and activated by keyboard.
- Radio-card and checkbox-card controls can be changed without a mouse.
- No keyboard trap remains after closing a dialog.

## Missing Environment Variables

- With Supabase variables missing, protected app routes show the setup-required state.
- PostHog does not initialize without `NEXT_PUBLIC_POSTHOG_KEY` and `NEXT_PUBLIC_POSTHOG_HOST`.
- Sentry does not initialize without `NEXT_PUBLIC_SENTRY_DSN`.
- Reminder Edge Function dry-run and missing Resend config paths do not expose secret values.

## Reduced Motion

- Enable `prefers-reduced-motion`.
- Exercise figures render static poses.
- Page remains usable without motion cues.

## Privacy

- Analytics consent defaults off.
- Product events contain only approved event names and non-private properties.
- Do not send names, emails, workout notes, body measurements, tokens, or private health details to analytics or logs.
- Exported data is only available to the signed-in user.
- Account deletion removes user-owned app data and the auth account in a staging project before production verification.
