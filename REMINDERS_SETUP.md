# Reminder Setup

WTG reminders use Supabase scheduled Edge Functions, Supabase Cron, and Resend. This repository includes the code and SQL, but email sending is not active until you deploy the function, set Supabase secrets, configure Cron, and use a verified Resend sending domain.

## Files

- `src/app/app/settings/reminders/page.tsx` lets users manage reminder preferences.
- `supabase/functions/send-reminders/index.ts` is the scheduled Edge Function.
- `supabase/reminders_schedule.sql` creates the 15-minute Supabase Cron schedule.
- `reminder_preferences.last_reminded_on` prevents duplicate reminders per local calendar day.

## Required Supabase Secrets

Set these with the Supabase CLI or dashboard. These values belong in server-side Supabase secrets.

```bash
supabase secrets set RESEND_API_KEY=your_resend_key
supabase secrets set EMAIL_FROM="WTG Home Fitness <workouts@your-verified-domain.com>"
supabase secrets set SITE_URL="https://your-app-domain.com"
supabase secrets set REMINDERS_FUNCTION_SECRET="generate-a-long-random-secret"
supabase secrets set REMINDERS_DRY_RUN="false"
```

For local or staging dry runs:

```bash
supabase secrets set REMINDERS_DRY_RUN="true"
```

Dry-run mode logs reminder candidates and does not call Resend or update `last_reminded_on`.

## Deploy The Function

From the repository root:

```bash
supabase functions deploy send-reminders
```

The function expects:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `RESEND_API_KEY`
- `EMAIL_FROM`
- `SITE_URL`
- `REMINDERS_FUNCTION_SECRET`
- optional `REMINDERS_DRY_RUN`
- optional `REMINDER_WINDOW_MINUTES`, default `15`

Supabase provides `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` inside Edge Functions when configured for the project. Confirm this in your Supabase project before enabling live sends.

## Schedule With Supabase Cron

1. Open `supabase/reminders_schedule.sql`.
2. Replace `YOUR_PROJECT_REF` with your Supabase project ref.
3. Replace `YOUR_REMINDERS_FUNCTION_SECRET` with the same secret stored in `REMINDERS_FUNCTION_SECRET`.
4. Run the SQL in the Supabase SQL Editor.

The schedule runs every 15 minutes.

## Reminder Logic

Each run:

1. Loads enabled reminder preferences with email opt-in.
2. Converts the current time into each user preference timezone.
3. Checks whether the selected local weekday and local reminder time fall inside the current run window.
4. Skips users already reminded on that local date.
5. Skips users who already completed a workout or low-energy session on that local date.
6. Sends a simple branded HTML and plain-text email through Resend.
7. Updates `last_reminded_on` only after a successful send.

## Safe Failure Behavior

- Missing Resend configuration is logged server-side and does not expose secret values.
- Missing Supabase function configuration returns a JSON error without crashing.
- Invalid invocation secret returns `401`.
- Dry-run mode makes local development safe.

## Testing Notes

Email delivery is not verified by this repository alone. Treat live reminders as unverified until:

- Resend API credentials are configured.
- `EMAIL_FROM` uses a verified Resend sending domain.
- The Edge Function is deployed.
- Cron SQL is applied.
- A real user has reminder preferences enabled and has not completed activity for the target local day.
