# WTG Internal Metrics

These metrics use privacy-aware product events and aggregate database counts. Do not include names, emails, workout notes, body measurements, or private health-related information in metric payloads.

## Activation rate

Users who complete onboarding divided by users who complete sign-up.

Events:
- `sign_up_completed`
- `onboarding_completed`

## First-workout completion rate

Users who complete at least one workout or low-energy session divided by users who complete onboarding.

Data:
- `workout_sessions.status = completed`
- `workout_sessions.session_type in ('program', 'low_energy')`

## Second-workout completion rate

Users who complete at least two workouts or low-energy sessions divided by users who complete at least one.

Data:
- Count completed `workout_sessions` per user.

## Workout completion rate

Completed workout sessions divided by started workout sessions.

Events:
- `workout_started`
- `workout_completed`

Data:
- `workout_sessions.status`

## D7 retention

Users with activity on or after day 7 after sign-up divided by activated users.

Data:
- `profiles.created_at`
- `workout_sessions.completed_local_date`

Use local activity dates where possible.

## Reminder opt-out rate

Users who disable reminders divided by users who enabled reminders.

Events:
- `reminder_enabled`
- `reminder_disabled`

Data:
- `reminder_preferences.enabled`

## Exercise skip rate

Skipped exercise rows divided by total workout exercise rows in completed sessions.

Events:
- `exercise_skipped`

Data:
- `workout_session_exercises.skipped`

## Low-energy mode usage rate

Low-energy completed sessions divided by all completed sessions.

Events:
- `low_energy_mode_started`

Data:
- `workout_sessions.session_type = low_energy`
- `workout_sessions.status = completed`
