create extension if not exists pgcrypto;

create or replace function public.wtg_int_array_between(items integer[], min_value integer, max_value integer)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(bool_and(item between min_value and max_value), true)
  from unnest(items) as item;
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (display_name is null or char_length(display_name) between 1 and 80),
  timezone text not null default 'UTC' check (char_length(timezone) between 1 and 80),
  fitness_goal text check (fitness_goal is null or fitness_goal in ('start_moving', 'build_strength', 'more_energy', 'mobility', 'fat_loss_support')),
  experience_level text check (experience_level is null or experience_level in ('new', 'beginner', 'returning')),
  minutes_per_session integer check (minutes_per_session is null or minutes_per_session between 5 and 90),
  days_per_week integer check (days_per_week is null or days_per_week between 1 and 7),
  equipment text[] not null default '{}',
  weekly_schedule integer[] not null default '{}' check (cardinality(weekly_schedule) <= 7 and public.wtg_int_array_between(weekly_schedule, 0, 6)),
  analytics_consent boolean not null default false,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.exercises (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name text not null check (char_length(name) between 1 and 120),
  category text not null check (category in ('strength', 'cardio', 'mobility', 'core', 'warmup', 'cooldown')),
  body_focus text[] not null default '{}',
  equipment text[] not null default '{}',
  difficulty integer not null check (difficulty between 1 and 5),
  impact_level text not null check (impact_level in ('low', 'moderate', 'high')),
  animation_key text not null check (animation_key ~ '^[a-z0-9_]+$'),
  instructions jsonb not null default '[]'::jsonb check (jsonb_typeof(instructions) = 'array'),
  common_mistakes jsonb not null default '[]'::jsonb check (jsonb_typeof(common_mistakes) = 'array'),
  safety_notes jsonb not null default '[]'::jsonb check (jsonb_typeof(safety_notes) = 'array'),
  regression_slug text references public.exercises(slug) on update cascade on delete set null,
  progression_slug text references public.exercises(slug) on update cascade on delete set null,
  low_energy_slug text references public.exercises(slug) on update cascade on delete set null,
  estimated_seconds integer not null check (estimated_seconds between 10 and 900),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.programs (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 1 and 140),
  description text not null check (char_length(description) between 1 and 600),
  goal text not null check (goal in ('start_moving', 'cardio', 'mobility', 'strength', 'low_energy')),
  level text not null check (level in ('beginner', 'easy', 'returning')),
  equipment text[] not null default '{}',
  days_per_week integer not null check (days_per_week between 1 and 7),
  estimated_minutes integer not null check (estimated_minutes between 5 and 60),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.program_days (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.programs(id) on delete cascade,
  week_number integer not null check (week_number between 1 and 52),
  day_number integer not null check (day_number between 1 and 7),
  title text not null check (char_length(title) between 1 and 140),
  focus text not null check (char_length(focus) between 1 and 140),
  estimated_minutes integer not null check (estimated_minutes between 5 and 60),
  is_recovery_day boolean not null default false,
  unique (program_id, week_number, day_number)
);

create table public.program_day_exercises (
  id uuid primary key default gen_random_uuid(),
  program_day_id uuid not null references public.program_days(id) on delete cascade,
  exercise_id uuid not null references public.exercises(id) on delete restrict,
  position integer not null check (position > 0),
  target_sets integer not null default 1 check (target_sets between 1 and 10),
  target_reps_min integer check (target_reps_min is null or target_reps_min between 1 and 200),
  target_reps_max integer check (target_reps_max is null or target_reps_max between 1 and 250),
  target_duration_seconds integer check (target_duration_seconds is null or target_duration_seconds between 5 and 1800),
  rest_seconds integer not null default 30 check (rest_seconds between 0 and 600),
  notes text,
  unique (program_day_id, position),
  check (target_reps_max is null or target_reps_min is null or target_reps_max >= target_reps_min),
  check (target_reps_min is not null or target_duration_seconds is not null)
);

create table public.user_programs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  program_id uuid not null references public.programs(id) on delete restrict,
  started_on date not null default current_date,
  scheduled_weekdays integer[] not null default '{}' check (cardinality(scheduled_weekdays) <= 7 and public.wtg_int_array_between(scheduled_weekdays, 0, 6)),
  status text not null default 'active' check (status in ('active', 'paused', 'completed', 'archived')),
  current_week integer not null default 1 check (current_week between 1 and 52),
  created_at timestamptz not null default now()
);

create table public.workout_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  user_program_id uuid references public.user_programs(id) on delete set null,
  program_day_id uuid references public.program_days(id) on delete set null,
  client_session_id text not null check (char_length(client_session_id) between 1 and 160),
  session_type text not null default 'program' check (session_type in ('program', 'low_energy', 'library', 'manual')),
  status text not null default 'in_progress' check (status in ('in_progress', 'completed', 'abandoned')),
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  completed_local_date date,
  total_seconds integer not null default 0 check (total_seconds between 0 and 86400),
  difficulty_rating integer check (difficulty_rating is null or difficulty_rating between 1 and 5),
  created_at timestamptz not null default now(),
  unique (user_id, client_session_id),
  check ((status = 'completed' and completed_at is not null) or status <> 'completed')
);

create table public.workout_session_exercises (
  id uuid primary key default gen_random_uuid(),
  workout_session_id uuid not null references public.workout_sessions(id) on delete cascade,
  exercise_id uuid not null references public.exercises(id) on delete restrict,
  position integer not null check (position > 0),
  target_sets integer not null default 1 check (target_sets between 1 and 10),
  target_reps_min integer check (target_reps_min is null or target_reps_min between 1 and 200),
  target_reps_max integer check (target_reps_max is null or target_reps_max between 1 and 250),
  target_duration_seconds integer check (target_duration_seconds is null or target_duration_seconds between 5 and 1800),
  completed_sets integer not null default 0 check (completed_sets between 0 and 10),
  completed_reps integer check (completed_reps is null or completed_reps between 0 and 500),
  completed_duration_seconds integer check (completed_duration_seconds is null or completed_duration_seconds between 0 and 86400),
  skipped boolean not null default false,
  replacement_exercise_id uuid references public.exercises(id) on delete set null,
  notes text,
  unique (workout_session_id, position),
  check (target_reps_max is null or target_reps_min is null or target_reps_max >= target_reps_min)
);

create table public.workout_set_logs (
  id uuid primary key default gen_random_uuid(),
  workout_session_exercise_id uuid not null references public.workout_session_exercises(id) on delete cascade,
  set_number integer not null check (set_number > 0),
  reps_completed integer check (reps_completed is null or reps_completed between 0 and 250),
  duration_seconds integer check (duration_seconds is null or duration_seconds between 0 and 1800),
  completed boolean not null default false,
  created_at timestamptz not null default now(),
  unique (workout_session_exercise_id, set_number)
);

create table public.reminder_preferences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  enabled boolean not null default false,
  reminder_time time not null default '08:00',
  reminder_days integer[] not null default '{}' check (cardinality(reminder_days) <= 7 and public.wtg_int_array_between(reminder_days, 0, 6)),
  timezone text not null default 'UTC' check (char_length(timezone) between 1 and 80),
  email_opt_in boolean not null default false,
  last_reminded_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger exercises_set_updated_at
before update on public.exercises
for each row execute function public.set_updated_at();

create trigger programs_set_updated_at
before update on public.programs
for each row execute function public.set_updated_at();

create trigger reminder_preferences_set_updated_at
before update on public.reminder_preferences
for each row execute function public.set_updated_at();

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, timezone, analytics_consent)
  values (
    new.id,
    nullif(coalesce(new.raw_user_meta_data ->> 'display_name', ''), ''),
    coalesce(nullif(new.raw_user_meta_data ->> 'timezone', ''), 'UTC'),
    coalesce((new.raw_user_meta_data ->> 'analytics_consent')::boolean, false)
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_auth_user();

create index profiles_onboarding_idx on public.profiles (onboarding_completed);
create index profiles_analytics_consent_idx on public.profiles (analytics_consent);
create index exercises_slug_idx on public.exercises (slug);
create index exercises_active_idx on public.exercises (is_active);
create index exercises_category_idx on public.exercises (category);
create index programs_slug_idx on public.programs (slug);
create index programs_active_idx on public.programs (is_active);
create index program_days_program_id_idx on public.program_days (program_id);
create index program_day_exercises_program_day_id_idx on public.program_day_exercises (program_day_id);
create index program_day_exercises_exercise_id_idx on public.program_day_exercises (exercise_id);
create index user_programs_user_id_idx on public.user_programs (user_id);
create index user_programs_program_id_idx on public.user_programs (program_id);
create index workout_sessions_user_id_idx on public.workout_sessions (user_id);
create index workout_sessions_user_completed_at_idx on public.workout_sessions (user_id, completed_at);
create index workout_sessions_user_completed_local_date_idx on public.workout_sessions (user_id, completed_local_date);
create index workout_sessions_program_day_id_idx on public.workout_sessions (program_day_id);
create index workout_session_exercises_session_id_idx on public.workout_session_exercises (workout_session_id);
create index workout_session_exercises_exercise_id_idx on public.workout_session_exercises (exercise_id);
create index workout_set_logs_session_exercise_id_idx on public.workout_set_logs (workout_session_exercise_id);
create index reminder_preferences_user_id_idx on public.reminder_preferences (user_id);

alter table public.profiles enable row level security;
alter table public.exercises enable row level security;
alter table public.programs enable row level security;
alter table public.program_days enable row level security;
alter table public.program_day_exercises enable row level security;
alter table public.user_programs enable row level security;
alter table public.workout_sessions enable row level security;
alter table public.workout_session_exercises enable row level security;
alter table public.workout_set_logs enable row level security;
alter table public.reminder_preferences enable row level security;

create policy "Profiles are readable by owner"
on public.profiles for select
to authenticated
using (id = auth.uid());

create policy "Profiles are insertable by owner"
on public.profiles for insert
to authenticated
with check (id = auth.uid());

create policy "Profiles are updateable by owner"
on public.profiles for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());

create policy "Profiles are deletable by owner"
on public.profiles for delete
to authenticated
using (id = auth.uid());

create policy "Active exercises are publicly readable"
on public.exercises for select
to anon, authenticated
using (is_active);

create policy "Active programs are publicly readable"
on public.programs for select
to anon, authenticated
using (is_active);

create policy "Active program days are publicly readable"
on public.program_days for select
to anon, authenticated
using (
  exists (
    select 1
    from public.programs
    where programs.id = program_days.program_id
      and programs.is_active
  )
);

create policy "Active program day exercises are publicly readable"
on public.program_day_exercises for select
to anon, authenticated
using (
  exists (
    select 1
    from public.program_days
    join public.programs on programs.id = program_days.program_id
    join public.exercises on exercises.id = program_day_exercises.exercise_id
    where program_days.id = program_day_exercises.program_day_id
      and programs.is_active
      and exercises.is_active
  )
);

create policy "User programs are readable by owner"
on public.user_programs for select
to authenticated
using (user_id = auth.uid());

create policy "User programs are insertable by owner"
on public.user_programs for insert
to authenticated
with check (user_id = auth.uid());

create policy "User programs are updateable by owner"
on public.user_programs for update
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy "User programs are deletable by owner"
on public.user_programs for delete
to authenticated
using (user_id = auth.uid());

create policy "Workout sessions are readable by owner"
on public.workout_sessions for select
to authenticated
using (user_id = auth.uid());

create policy "Workout sessions are insertable by owner"
on public.workout_sessions for insert
to authenticated
with check (user_id = auth.uid());

create policy "Workout sessions are updateable by owner"
on public.workout_sessions for update
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy "Workout sessions are deletable by owner"
on public.workout_sessions for delete
to authenticated
using (user_id = auth.uid());

create policy "Workout session exercises are readable by owner"
on public.workout_session_exercises for select
to authenticated
using (
  exists (
    select 1 from public.workout_sessions
    where workout_sessions.id = workout_session_exercises.workout_session_id
      and workout_sessions.user_id = auth.uid()
  )
);

create policy "Workout session exercises are insertable by owner"
on public.workout_session_exercises for insert
to authenticated
with check (
  exists (
    select 1 from public.workout_sessions
    where workout_sessions.id = workout_session_exercises.workout_session_id
      and workout_sessions.user_id = auth.uid()
  )
);

create policy "Workout session exercises are updateable by owner"
on public.workout_session_exercises for update
to authenticated
using (
  exists (
    select 1 from public.workout_sessions
    where workout_sessions.id = workout_session_exercises.workout_session_id
      and workout_sessions.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.workout_sessions
    where workout_sessions.id = workout_session_exercises.workout_session_id
      and workout_sessions.user_id = auth.uid()
  )
);

create policy "Workout session exercises are deletable by owner"
on public.workout_session_exercises for delete
to authenticated
using (
  exists (
    select 1 from public.workout_sessions
    where workout_sessions.id = workout_session_exercises.workout_session_id
      and workout_sessions.user_id = auth.uid()
  )
);

create policy "Workout set logs are readable by owner"
on public.workout_set_logs for select
to authenticated
using (
  exists (
    select 1
    from public.workout_session_exercises
    join public.workout_sessions on workout_sessions.id = workout_session_exercises.workout_session_id
    where workout_session_exercises.id = workout_set_logs.workout_session_exercise_id
      and workout_sessions.user_id = auth.uid()
  )
);

create policy "Workout set logs are insertable by owner"
on public.workout_set_logs for insert
to authenticated
with check (
  exists (
    select 1
    from public.workout_session_exercises
    join public.workout_sessions on workout_sessions.id = workout_session_exercises.workout_session_id
    where workout_session_exercises.id = workout_set_logs.workout_session_exercise_id
      and workout_sessions.user_id = auth.uid()
  )
);

create policy "Workout set logs are updateable by owner"
on public.workout_set_logs for update
to authenticated
using (
  exists (
    select 1
    from public.workout_session_exercises
    join public.workout_sessions on workout_sessions.id = workout_session_exercises.workout_session_id
    where workout_session_exercises.id = workout_set_logs.workout_session_exercise_id
      and workout_sessions.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.workout_session_exercises
    join public.workout_sessions on workout_sessions.id = workout_session_exercises.workout_session_id
    where workout_session_exercises.id = workout_set_logs.workout_session_exercise_id
      and workout_sessions.user_id = auth.uid()
  )
);

create policy "Workout set logs are deletable by owner"
on public.workout_set_logs for delete
to authenticated
using (
  exists (
    select 1
    from public.workout_session_exercises
    join public.workout_sessions on workout_sessions.id = workout_session_exercises.workout_session_id
    where workout_session_exercises.id = workout_set_logs.workout_session_exercise_id
      and workout_sessions.user_id = auth.uid()
  )
);

create policy "Reminder preferences are readable by owner"
on public.reminder_preferences for select
to authenticated
using (user_id = auth.uid());

create policy "Reminder preferences are insertable by owner"
on public.reminder_preferences for insert
to authenticated
with check (user_id = auth.uid());

create policy "Reminder preferences are updateable by owner"
on public.reminder_preferences for update
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy "Reminder preferences are deletable by owner"
on public.reminder_preferences for delete
to authenticated
using (user_id = auth.uid());
