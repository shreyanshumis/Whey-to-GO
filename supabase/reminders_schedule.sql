-- WTG Home Fitness reminder scheduler.
-- Run this in the Supabase SQL Editor after deploying the send-reminders Edge Function.
-- Replace the placeholders before running.

create extension if not exists pg_cron with schema extensions;
create extension if not exists pg_net with schema extensions;

select cron.schedule(
  'wtg-send-reminders-every-15-minutes',
  '*/15 * * * *',
  $$
  select net.http_post(
    url := 'https://YOUR_PROJECT_REF.functions.supabase.co/send-reminders',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-wtg-reminder-secret', 'YOUR_REMINDERS_FUNCTION_SECRET'
    ),
    body := jsonb_build_object('source', 'supabase-cron')
  );
  $$
);

-- To remove the schedule later:
-- select cron.unschedule('wtg-send-reminders-every-15-minutes');
