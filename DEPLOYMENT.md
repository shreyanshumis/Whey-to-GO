# WTG Home Fitness Deployment

This guide prepares WTG Home Fitness for Vercel deployment with Supabase Auth/PostgreSQL, Resend reminders, PostHog analytics, and Sentry monitoring. Treat deployment as complete only after these steps are performed in the target environments.

## 1. Create A Supabase Project

1. Open the Supabase dashboard.
2. Create a new project for WTG Home Fitness.
3. Save the project ref, project URL, publishable key, and a server-only secret/service role key in a password manager.
4. Keep the server-only secret out of browser code and out of git.

## 2. Add Supabase Keys To Environments

Use these variable names everywhere:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=
```

Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in local, preview, and production environments.

Set `SUPABASE_SECRET_KEY` only in server environments such as Vercel project environment variables and Supabase Edge Function secrets. Client Components should use only public keys.

## 3. Apply Database Migrations

Use either the Supabase CLI or SQL Editor. See `SUPABASE_SETUP.md` for detailed commands.

CLI path:

```bash
supabase login
supabase link --project-ref your-project-ref
supabase db push
```

SQL Editor path:

1. Open `supabase/migrations`.
2. Run each migration in filename order.
3. Confirm all tables, indexes, triggers, and RLS policies exist.

## 4. Seed Exercise And Program Content

After migrations succeed, run `supabase/seed.sql` in the Supabase SQL Editor.

Confirm these programs exist and are active:

- Start Moving: 21 Days
- No-Jump Cardio
- Mobility Reset

Confirm exercise rows include valid `animation_key` values.

## 5. Configure Supabase Auth Redirect URLs

In Supabase Auth settings, add redirect URLs for every environment:

```text
http://localhost:3000/auth/callback
https://your-preview-domain.vercel.app/auth/callback
https://your-production-domain.com/auth/callback
```

Set the production site URL to the production domain. Keep preview URLs updated if Vercel preview domains are restricted.

## 6. Configure Resend And Verified Sender Domain

1. Create a Resend account.
2. Verify the sender domain.
3. Create an API key.
4. Set:

```bash
RESEND_API_KEY=
EMAIL_FROM="WTG Home Fitness <workouts@your-verified-domain.com>"
```

For Supabase reminders, set the Edge Function secrets described in `REMINDERS_SETUP.md`, including `REMINDERS_FUNCTION_SECRET`, `SITE_URL`, and `REMINDERS_DRY_RUN`.

Reminder email delivery is unverified until a verified domain and real credentials are configured.

## 7. Add PostHog And Sentry Keys

Set PostHog:

```bash
NEXT_PUBLIC_POSTHOG_KEY=
NEXT_PUBLIC_POSTHOG_HOST=
```

Set Sentry:

```bash
NEXT_PUBLIC_SENTRY_DSN=
```

Analytics initializes only after user consent. Event payloads should exclude names, emails, workout notes, body measurements, secrets, tokens, and private health details.

## 8. Connect GitHub To Vercel

1. Push the repository to GitHub.
2. Open Vercel and import the GitHub repository.
3. Select the Next.js framework preset.
4. Keep the build command as:

```bash
npm run build
```

5. Keep the install command as:

```bash
npm ci
```

## 9. Add Vercel Environment Variables

Add these to Vercel for preview and production as appropriate:

```bash
NEXT_PUBLIC_SITE_URL=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=
RESEND_API_KEY=
EMAIL_FROM=
NEXT_PUBLIC_POSTHOG_KEY=
NEXT_PUBLIC_POSTHOG_HOST=
NEXT_PUBLIC_SENTRY_DSN=
```

Use production values only in production. Use a staging Supabase project for previews when possible.

## 10. Deploy Preview And Production

1. Open a pull request to trigger a preview deployment.
2. Review Vercel build logs.
3. Run the QA checklist in `docs/qa-checklist.md` against the preview URL.
4. Merge only after preview verification.
5. Promote or deploy production.
6. Run the production verification checklist below.

## 11. Verify After Deployment

Authentication:

- Sign up with email/password.
- Confirm the auth callback redirects correctly.
- Complete onboarding.
- Sign out and sign back in.

Workout saving:

- Start a planned workout.
- Complete a set.
- Refresh and confirm draft restore.
- Finish the workout.
- Confirm progress updates.

Reminders:

- Enable reminders in settings.
- Confirm `reminder_preferences` updates.
- Deploy `send-reminders`.
- Apply `supabase/reminders_schedule.sql`.
- Test dry-run first, then live sending only after Resend is verified.

Analytics:

- Leave analytics consent off and confirm PostHog does not initialize.
- Turn consent on and confirm only approved product events are sent.

Error monitoring:

- Confirm Sentry is enabled with the DSN.
- Trigger a safe test error in a non-production environment.
- Confirm no secrets, tokens, names, emails, or private workout notes appear in Sentry.

Data controls:

- Export user data from `/app/settings/data`.
- Confirm JSON contains profile, programs, workouts, exercise logs, set logs, and reminder preferences.
- Test account deletion in staging before production.
- Confirm deleted accounts cannot sign in and user-owned rows are gone.

## Final Release Checklist

- `npm run lint`
- `npm run typecheck`
- `npm run test`
- `npm run build`
- Review Supabase RLS policies.
- Verify account deletion.
- Verify mobile layout.
- Verify reduced-motion behavior.
- Verify no production secret is exposed in browser bundles.
