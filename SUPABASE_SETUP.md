# Supabase Setup

WTG Home Fitness has Supabase scaffolding, SQL migrations, and seed data, but this repository does not require a running local Supabase instance. The migrations are not applied automatically by the app.

## Files

- `supabase/migrations/202606260001_initial_schema.sql` creates the MVP schema, indexes, triggers, profile creation hook, and Row-Level Security policies.
- `supabase/migrations/202606260003_analytics_consent.sql` adds the user analytics consent preference used by PostHog gating.
- `supabase/migrations/202607090001_google_oauth_profile_name.sql` lets new Google users carry their Google display name into their private WTG profile.
- `supabase/seed.sql` inserts shared exercise catalog data and the three starter programs.
- `src/lib/supabase/client.ts` creates a browser Supabase client with public environment variables only.
- `src/lib/supabase/server.ts` creates server-side clients. The admin client reads `SUPABASE_SECRET_KEY` only on the server.
- `src/lib/supabase/types.ts` contains hand-written TypeScript database types until generated Supabase types are introduced.
- `REMINDERS_SETUP.md` explains the optional Supabase Cron, Edge Function, and Resend email reminder setup.

## Environment Variables

Copy `.env.example` to `.env.local` and fill in values from your Supabase project when you are ready to connect:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=
RESEND_API_KEY=
EMAIL_FROM=
NEXT_PUBLIC_POSTHOG_KEY=
NEXT_PUBLIC_POSTHOG_HOST=
NEXT_PUBLIC_SENTRY_DSN=
```

Only variables beginning with `NEXT_PUBLIC_` are safe to expose to browser code. Never import or reference `SUPABASE_SECRET_KEY` or `RESEND_API_KEY` from Client Components or browser utilities.

Google's OAuth client secret belongs in the Supabase provider settings, not in this app's `.env.local` file.

## Enable Google Sign-In

Google OAuth uses two different callback locations. Keeping them straight avoids most setup failures:

- **Google redirects to Supabase:** `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`
- **Supabase redirects to WTG:** `http://localhost:3000/auth/callback` during local development, or `https://YOUR_DOMAIN/auth/callback` in production

### 1. Configure the Google consent screen

1. Open [Google Cloud Console](https://console.cloud.google.com/) and select or create the project for WTG.
2. Open **Google Auth Platform**.
3. Under **Branding**, set the app name, support email, and developer contact email.
4. Under **Audience**, choose **External** unless WTG is limited to one Google Workspace organization.
5. If the app is in testing mode, add the Google accounts that should be allowed to test sign-in. Other accounts will be rejected until the app is published.
6. Under **Data Access**, keep only the basic scopes WTG needs:
   - `openid`
   - `.../auth/userinfo.email`
   - `.../auth/userinfo.profile`

WTG does not request Google Drive, Calendar, Contacts, or fitness data.

### 2. Create the Google OAuth client

1. In **Google Auth Platform > Clients**, create an OAuth client.
2. Choose **Web application**.
3. Add these **Authorized JavaScript origins**:
   - `http://localhost:3000`
   - Your production origin, for example `https://wtg.example.com`
4. Add exactly this **Authorized redirect URI**, replacing the project reference:

```text
https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback
```

You can copy the exact callback URL from **Supabase Dashboard > Authentication > Sign In / Providers > Google**. Do not put WTG's `/auth/callback` URL in Google's redirect URI field.

5. Create the client and securely retain its Client ID and Client Secret.

### 3. Enable Google in Supabase

1. Open **Supabase Dashboard > Authentication > Sign In / Providers > Google**.
2. Enable the Google provider.
3. Paste the Google Client ID and Client Secret.
4. Save the provider settings.

The Google Client Secret stays in Supabase. Do not commit it or add it to browser-visible environment variables.

### 4. Allow WTG callback URLs in Supabase

1. Open **Supabase Dashboard > Authentication > URL Configuration**.
2. Set **Site URL** to your primary app URL. Use `http://localhost:3000` while testing locally.
3. Add these **Redirect URLs**:

```text
http://localhost:3000/auth/callback
https://YOUR_DOMAIN/auth/callback
```

Add preview-domain patterns only if you intentionally want Google sign-in on preview deployments. Keep the list narrower in production.

### 5. Apply the latest profile migration

Run `supabase db push` for a linked project, or execute `supabase/migrations/202607090001_google_oauth_profile_name.sql` in the Supabase SQL Editor. This lets the private WTG profile use the name supplied by Google for a more personal greeting.

### 6. Test the complete flow

1. Restart WTG after changing local environment values.
2. Open `http://localhost:3000/sign-in`.
3. Choose **Continue with Google**.
4. Select a Google account and approve the basic profile request.
5. Confirm that WTG returns to `/app/onboarding` for a new user or `/app` for a returning user.
6. In **Supabase Dashboard > Authentication > Users**, confirm that the user lists `google` as an identity provider.
7. Complete onboarding and confirm the dashboard uses the chosen or imported display name.

If Google says the app is blocked or the user is unauthorized, check the Google Auth Platform audience and test-user list. If WTG returns with a setup message, compare the redirect URLs character for character, including protocol, port, path, and trailing slash.

## Apply With Supabase CLI

Use this path when you have the Supabase CLI installed and want migration history. A hosted project does not require a local Supabase instance.

1. Log in:

```bash
supabase login
```

2. Link the project from this repository directory:

```bash
supabase link --project-ref your-project-ref
```

3. Push migrations to the linked hosted project:

```bash
supabase db push
```

4. Seed shared catalog data.

For a local Supabase database, `supabase db reset` applies migrations and then runs `supabase/seed.sql`. This is optional and only needed if you choose to run a local Supabase stack:

```bash
supabase db reset
```

For a hosted Supabase project, apply `supabase/seed.sql` through the SQL Editor after `supabase db push`. This avoids relying on a local database and keeps seed execution explicit.

## Apply With Supabase SQL Editor

Use this path when you prefer the dashboard or do not have the CLI installed.

1. Open your Supabase project dashboard.
2. Go to SQL Editor.
3. Apply every file in `supabase/migrations` in filename order.
4. Open `supabase/seed.sql`, copy the full contents, paste it into a new query, and run it after all migrations succeed.
5. Confirm these tables exist in the `public` schema:

```text
profiles
exercises
programs
program_days
program_day_exercises
user_programs
workout_sessions
workout_session_exercises
workout_set_logs
reminder_preferences
```

## Security Model

Every table has Row-Level Security enabled.

- Anonymous and authenticated public users can read only active shared catalog records: exercises, programs, program days, and program day exercises.
- Authenticated users can read and modify only their own profile, program enrollment, workout sessions, workout exercise logs, set logs, and reminder preferences.
- Users cannot insert, update, or delete shared exercises or programs through public clients.
- A trigger on `auth.users` creates a matching `profiles` row after sign-up.

## Notes For Future Work

- Generate database types after the first real Supabase project is available, then compare them against `src/lib/supabase/types.ts`.
- Add Zod validation before wiring forms or Route Handlers to these tables.
- Do not seed user workout data as production mock data. The seed file intentionally contains only shared catalog and program content.
- Email reminders use `reminder_preferences`; deploy the Edge Function and Cron schedule in `REMINDERS_SETUP.md` before enabling live reminder emails.
