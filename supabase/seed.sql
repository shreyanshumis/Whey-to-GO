insert into public.exercises (
  slug,
  name,
  category,
  body_focus,
  equipment,
  difficulty,
  impact_level,
  animation_key,
  instructions,
  common_mistakes,
  safety_notes,
  estimated_seconds,
  is_active
)
values
  ('chair-squat', 'Chair Squat', 'strength', array['legs', 'glutes'], array['chair'], 1, 'low', 'squat', '["Stand in front of a sturdy chair.", "Sit back until your hips tap the chair.", "Stand tall and press through your whole foot."]'::jsonb, '["Knees collapsing inward.", "Dropping quickly onto the chair."]'::jsonb, '["Use a stable chair that will not slide.", "Keep the movement slow and controlled."]'::jsonb, 45, true),
  ('bodyweight-squat', 'Bodyweight Squat', 'strength', array['legs', 'glutes'], array[]::text[], 2, 'low', 'squat', '["Stand with feet about shoulder width.", "Bend knees and hips as if sitting back.", "Stand tall without locking your knees hard."]'::jsonb, '["Heels lifting.", "Chest collapsing forward."]'::jsonb, '["Use chair squat if depth feels unsafe.", "Stop if knee pain feels sharp."]'::jsonb, 45, true),
  ('wall-push-up', 'Wall Push-Up', 'strength', array['chest', 'arms'], array['wall'], 1, 'low', 'wall_pushup', '["Place hands on a wall at chest height.", "Step back until your body forms a straight line.", "Bend elbows, then press the wall away."]'::jsonb, '["Shrugging shoulders.", "Letting hips sag."]'::jsonb, '["Use a sturdy wall surface.", "Move closer to make it easier."]'::jsonb, 45, true),
  ('incline-push-up', 'Incline Push-Up', 'strength', array['chest', 'arms', 'core'], array['counter'], 2, 'low', 'incline_pushup', '["Place hands on a stable counter or bench.", "Keep ribs and hips in one line.", "Lower with control and press back up."]'::jsonb, '["Hands too far forward.", "Holding breath."]'::jsonb, '["Make sure the surface cannot move.", "Use wall push-up if wrists or shoulders complain."]'::jsonb, 45, true),
  ('knee-push-up', 'Knee Push-Up', 'strength', array['chest', 'arms', 'core'], array['mat'], 3, 'low', 'knee_pushup', '["Start on hands and knees.", "Walk hands forward until hips are open.", "Lower chest between hands and press up."]'::jsonb, '["Bending only at the neck.", "Letting lower back dip."]'::jsonb, '["Pad knees if needed.", "Use incline push-up for an easier version."]'::jsonb, 45, true),
  ('glute-bridge', 'Glute Bridge', 'strength', array['glutes', 'hamstrings'], array['mat'], 1, 'low', 'glute_bridge', '["Lie on your back with knees bent.", "Press feet into the floor.", "Lift hips until shoulders, hips, and knees line up."]'::jsonb, '["Arching the lower back.", "Feet too far away."]'::jsonb, '["Keep ribs relaxed.", "Stop if your lower back pinches."]'::jsonb, 45, true),
  ('reverse-lunge', 'Reverse Lunge', 'strength', array['legs', 'glutes'], array[]::text[], 3, 'low', 'lunge', '["Stand tall with feet hip width.", "Step one foot back softly.", "Bend both knees, then return to standing."]'::jsonb, '["Front knee diving inward.", "Pushing off the back foot too hard."]'::jsonb, '["Hold a wall for balance.", "Use squats if lunges bother your knees."]'::jsonb, 45, true),
  ('calf-raise', 'Calf Raise', 'strength', array['calves', 'ankles'], array[]::text[], 1, 'low', 'calf_raise', '["Stand tall near a wall if needed.", "Rise onto the balls of your feet.", "Lower slowly with control."]'::jsonb, '["Rolling ankles outward.", "Bouncing quickly."]'::jsonb, '["Use fingertip support for balance.", "Keep pressure even across the foot."]'::jsonb, 35, true),
  ('wall-sit', 'Wall Sit', 'strength', array['legs'], array['wall'], 2, 'low', 'wall_sit', '["Lean your back against a wall.", "Slide down into a comfortable squat.", "Hold while breathing steadily."]'::jsonb, '["Sitting too low too soon.", "Holding breath."]'::jsonb, '["Stay above painful knee angles.", "Stand up slowly when finished."]'::jsonb, 30, true),
  ('bird-dog', 'Bird Dog', 'core', array['core', 'back'], array['mat'], 2, 'low', 'bird_dog', '["Start on hands and knees.", "Reach opposite arm and leg long.", "Pause, then return with control."]'::jsonb, '["Twisting hips open.", "Moving too fast."]'::jsonb, '["Keep gaze down.", "Reach shorter if balance is difficult."]'::jsonb, 45, true),
  ('dead-bug', 'Dead Bug', 'core', array['core'], array['mat'], 2, 'low', 'dead_bug', '["Lie on your back with knees above hips.", "Brace gently like zipping up tight pants.", "Lower opposite arm and leg, then switch."]'::jsonb, '["Lower back arching.", "Moving beyond control."]'::jsonb, '["Keep the range small at first.", "Stop if your back feels strained."]'::jsonb, 45, true),
  ('knee-plank', 'Knee Plank', 'core', array['core', 'shoulders'], array['mat'], 2, 'low', 'plank', '["Set forearms on the floor.", "Keep knees down and hips forward.", "Hold a long line from shoulders to knees."]'::jsonb, '["Hips too high.", "Shoulders creeping to ears."]'::jsonb, '["Use padding under knees.", "Rest early if form slips."]'::jsonb, 25, true),
  ('plank', 'Plank', 'core', array['core', 'shoulders'], array['mat'], 4, 'low', 'plank', '["Set forearms on the floor.", "Step feet back into a straight line.", "Hold while breathing calmly."]'::jsonb, '["Lower back sagging.", "Holding breath."]'::jsonb, '["Use knee plank if form breaks.", "Stop for sharp shoulder or back pain."]'::jsonb, 25, true),
  ('marching-in-place', 'Marching in Place', 'cardio', array['legs', 'heart'], array[]::text[], 1, 'low', 'march', '["Stand tall.", "Lift one knee, then the other.", "Swing arms naturally."]'::jsonb, '["Leaning back.", "Stomping the feet."]'::jsonb, '["Keep steps quiet.", "Use a wall for balance if needed."]'::jsonb, 60, true),
  ('step-touches', 'Step Touches', 'cardio', array['legs', 'heart'], array[]::text[], 1, 'low', 'step_touch', '["Step one foot to the side.", "Bring the other foot in to tap.", "Repeat side to side with easy arms."]'::jsonb, '["Twisting knees.", "Rushing the rhythm."]'::jsonb, '["Keep steps small.", "Stay on a non-slip surface."]'::jsonb, 60, true),
  ('shadow-boxing', 'Shadow Boxing', 'cardio', array['arms', 'heart'], array[]::text[], 2, 'low', 'shadow_box', '["Stand with soft knees.", "Punch forward lightly.", "Keep moving at a pace you can control."]'::jsonb, '["Locking elbows.", "Tensing shoulders."]'::jsonb, '["Punch the air only.", "Keep wrists straight."]'::jsonb, 60, true),
  ('mountain-climber', 'Mountain Climber', 'cardio', array['core', 'heart'], array['mat'], 4, 'moderate', 'mountain_climber', '["Start in a high plank.", "Bring one knee toward your chest.", "Switch sides at a controlled pace."]'::jsonb, '["Hips bouncing high.", "Hands drifting under the face."]'::jsonb, '["Slow down before form breaks.", "Use marching in place for low energy days."]'::jsonb, 30, true),
  ('jumping-jack', 'Jumping Jack', 'cardio', array['full_body', 'heart'], array[]::text[], 4, 'high', 'jumping_jack', '["Stand tall with arms by sides.", "Jump feet out as arms lift.", "Jump back to the start softly."]'::jsonb, '["Landing loudly.", "Locking knees."]'::jsonb, '["Use step touches for no-jump cardio.", "Avoid if jumping bothers joints."]'::jsonb, 45, true),
  ('cat-cow', 'Cat-Cow', 'mobility', array['spine'], array['mat'], 1, 'low', 'cat_cow', '["Start on hands and knees.", "Round your back gently.", "Then soften and lift your chest."]'::jsonb, '["Forcing the range.", "Holding breath."]'::jsonb, '["Move slowly.", "Keep the neck comfortable."]'::jsonb, 45, true),
  ('childs-pose', 'Child''s Pose', 'mobility', array['back', 'hips'], array['mat'], 1, 'low', 'stretch', '["Kneel on the floor.", "Sit hips back toward heels.", "Reach arms forward and breathe."]'::jsonb, '["Forcing hips down.", "Compressing uncomfortable knees."]'::jsonb, '["Place a cushion under knees if needed.", "Skip if kneeling is uncomfortable."]'::jsonb, 45, true),
  ('hip-flexor-stretch', 'Hip-Flexor Stretch', 'mobility', array['hips'], array['mat'], 2, 'low', 'stretch', '["Step one foot forward into a short lunge.", "Tuck hips slightly under.", "Hold a gentle stretch at the front of the back hip."]'::jsonb, '["Arching the lower back.", "Leaning too far forward."]'::jsonb, '["Use padding under the back knee.", "Keep the stretch mild."]'::jsonb, 40, true),
  ('shoulder-circles', 'Shoulder Circles', 'warmup', array['shoulders'], array[]::text[], 1, 'low', 'stretch', '["Stand or sit tall.", "Circle shoulders slowly backward.", "Reverse direction after several reps."]'::jsonb, '["Shrugging hard.", "Moving through pain."]'::jsonb, '["Keep circles small if shoulders feel stiff.", "Stop for sharp pain."]'::jsonb, 35, true),
  ('hamstring-stretch', 'Hamstring Stretch', 'mobility', array['hamstrings'], array[]::text[], 1, 'low', 'stretch', '["Place one heel forward.", "Keep the knee softly bent.", "Hinge at hips until you feel a gentle stretch."]'::jsonb, '["Rounding deeply through the back.", "Locking the knee."]'::jsonb, '["Keep the stretch gentle.", "Use a chair for balance."]'::jsonb, 40, true),
  ('superman-hold', 'Superman Hold', 'core', array['back', 'glutes'], array['mat'], 3, 'low', 'superman', '["Lie face down with arms forward.", "Lift arms and legs slightly.", "Hold briefly, then lower with control."]'::jsonb, '["Lifting too high.", "Cranking the neck upward."]'::jsonb, '["Keep the lift small.", "Skip if your lower back pinches."]'::jsonb, 25, true),
  ('shoulder-taps', 'Shoulder Taps', 'core', array['core', 'shoulders'], array['mat'], 4, 'low', 'shoulder_tap', '["Start in a high plank.", "Tap one hand to the opposite shoulder.", "Switch sides while keeping hips steady."]'::jsonb, '["Rocking side to side.", "Holding breath."]'::jsonb, '["Widen feet for balance.", "Use knee plank if wrists or core fatigue."]'::jsonb, 35, true)
on conflict (slug) do update set
  name = excluded.name,
  category = excluded.category,
  body_focus = excluded.body_focus,
  equipment = excluded.equipment,
  difficulty = excluded.difficulty,
  impact_level = excluded.impact_level,
  animation_key = excluded.animation_key,
  instructions = excluded.instructions,
  common_mistakes = excluded.common_mistakes,
  safety_notes = excluded.safety_notes,
  estimated_seconds = excluded.estimated_seconds,
  is_active = excluded.is_active;

update public.exercises set
  regression_slug = case slug
    when 'bodyweight-squat' then 'chair-squat'
    when 'reverse-lunge' then 'bodyweight-squat'
    when 'incline-push-up' then 'wall-push-up'
    when 'knee-push-up' then 'incline-push-up'
    when 'plank' then 'knee-plank'
    when 'mountain-climber' then 'marching-in-place'
    when 'jumping-jack' then 'step-touches'
    when 'shoulder-taps' then 'knee-plank'
    when 'superman-hold' then 'bird-dog'
    else regression_slug
  end,
  progression_slug = case slug
    when 'chair-squat' then 'bodyweight-squat'
    when 'bodyweight-squat' then 'reverse-lunge'
    when 'wall-push-up' then 'incline-push-up'
    when 'incline-push-up' then 'knee-push-up'
    when 'knee-plank' then 'plank'
    when 'marching-in-place' then 'mountain-climber'
    when 'step-touches' then 'jumping-jack'
    when 'bird-dog' then 'superman-hold'
    else progression_slug
  end,
  low_energy_slug = case slug
    when 'bodyweight-squat' then 'chair-squat'
    when 'reverse-lunge' then 'chair-squat'
    when 'incline-push-up' then 'wall-push-up'
    when 'knee-push-up' then 'wall-push-up'
    when 'plank' then 'knee-plank'
    when 'mountain-climber' then 'marching-in-place'
    when 'jumping-jack' then 'step-touches'
    when 'shoulder-taps' then 'knee-plank'
    else low_energy_slug
  end
where slug in (
  'chair-squat',
  'bodyweight-squat',
  'reverse-lunge',
  'wall-push-up',
  'incline-push-up',
  'knee-push-up',
  'knee-plank',
  'plank',
  'marching-in-place',
  'step-touches',
  'mountain-climber',
  'jumping-jack',
  'bird-dog',
  'superman-hold',
  'shoulder-taps'
);

insert into public.programs (slug, title, description, goal, level, equipment, days_per_week, estimated_minutes, is_active)
values
  ('start-moving-21-days', 'Start Moving: 21 Days', 'A gentle three-week starter path for building confidence with simple full-body movement.', 'start_moving', 'beginner', array['chair', 'mat'], 3, 18, true),
  ('no-jump-cardio', 'No-Jump Cardio', 'Apartment-friendly cardio sessions without jumping, burpees, or complex choreography.', 'cardio', 'beginner', array[]::text[], 3, 16, true),
  ('mobility-reset', 'Mobility Reset', 'Short mobility sessions for stiff mornings, low-energy days, or returning after missed workouts.', 'mobility', 'easy', array['mat'], 4, 10, true)
on conflict (slug) do update set
  title = excluded.title,
  description = excluded.description,
  goal = excluded.goal,
  level = excluded.level,
  equipment = excluded.equipment,
  days_per_week = excluded.days_per_week,
  estimated_minutes = excluded.estimated_minutes,
  is_active = excluded.is_active;

with program_day_seed(program_slug, week_number, day_number, title, focus, estimated_minutes, is_recovery_day) as (
  values
    ('start-moving-21-days', 1, 1, 'Full Body Basics', 'squat, push, core', 18, false),
    ('start-moving-21-days', 1, 3, 'Gentle Cardio and Core', 'low-impact cardio', 16, false),
    ('start-moving-21-days', 1, 5, 'Mobility and Strength', 'easy strength', 18, false),
    ('start-moving-21-days', 2, 1, 'Build the Pattern', 'repeatable basics', 20, false),
    ('start-moving-21-days', 2, 3, 'Steady Energy', 'cardio confidence', 18, false),
    ('start-moving-21-days', 2, 5, 'Stronger Core', 'core and glutes', 18, false),
    ('start-moving-21-days', 3, 1, 'More Range', 'legs and upper body', 21, false),
    ('start-moving-21-days', 3, 3, 'Cardio Flow', 'no-pressure cardio', 20, false),
    ('start-moving-21-days', 3, 5, 'Finish Strong', 'full-body recap', 21, false),
    ('no-jump-cardio', 1, 1, 'Quiet Cardio Start', 'low-impact heart rate', 14, false),
    ('no-jump-cardio', 1, 3, 'Box and Step', 'arms and steps', 16, false),
    ('no-jump-cardio', 1, 5, 'No-Jump Builder', 'steady cardio', 18, false),
    ('mobility-reset', 1, 1, 'Spine and Shoulders', 'upper body mobility', 9, true),
    ('mobility-reset', 1, 2, 'Hips and Hamstrings', 'lower body mobility', 10, true),
    ('mobility-reset', 1, 4, 'Easy Reset', 'full-body reset', 8, true)
)
insert into public.program_days (program_id, week_number, day_number, title, focus, estimated_minutes, is_recovery_day)
select programs.id, program_day_seed.week_number, program_day_seed.day_number, program_day_seed.title, program_day_seed.focus, program_day_seed.estimated_minutes, program_day_seed.is_recovery_day
from program_day_seed
join public.programs on programs.slug = program_day_seed.program_slug
on conflict (program_id, week_number, day_number) do update set
  title = excluded.title,
  focus = excluded.focus,
  estimated_minutes = excluded.estimated_minutes,
  is_recovery_day = excluded.is_recovery_day;

with exercise_seed(program_slug, week_number, day_number, position, exercise_slug, target_sets, target_reps_min, target_reps_max, target_duration_seconds, rest_seconds, notes) as (
  values
    ('start-moving-21-days', 1, 1, 1, 'shoulder-circles', 1, null, null, 45, 10, 'Warm up slowly.'),
    ('start-moving-21-days', 1, 1, 2, 'chair-squat', 2, 8, 10, null, 35, 'Use the chair every rep.'),
    ('start-moving-21-days', 1, 1, 3, 'wall-push-up', 2, 8, 12, null, 35, 'Step closer if needed.'),
    ('start-moving-21-days', 1, 1, 4, 'dead-bug', 2, 6, 8, null, 30, 'Move only as far as control allows.'),
    ('start-moving-21-days', 1, 3, 1, 'marching-in-place', 2, null, null, 60, 20, 'Keep steps quiet.'),
    ('start-moving-21-days', 1, 3, 2, 'step-touches', 2, null, null, 60, 20, 'Small steps are fine.'),
    ('start-moving-21-days', 1, 3, 3, 'bird-dog', 2, 6, 8, null, 30, 'Pause each reach.'),
    ('start-moving-21-days', 1, 5, 1, 'cat-cow', 1, null, null, 45, 10, 'Move slowly.'),
    ('start-moving-21-days', 1, 5, 2, 'glute-bridge', 2, 10, 12, null, 35, 'Stop before back strain.'),
    ('start-moving-21-days', 1, 5, 3, 'calf-raise', 2, 10, 15, null, 25, 'Use wall support if needed.'),
    ('start-moving-21-days', 2, 1, 1, 'bodyweight-squat', 2, 8, 12, null, 35, 'Switch to chair squat anytime.'),
    ('start-moving-21-days', 2, 1, 2, 'incline-push-up', 2, 8, 10, null, 35, 'Use a stable surface.'),
    ('start-moving-21-days', 2, 1, 3, 'knee-plank', 2, null, null, 20, 35, 'Rest before form breaks.'),
    ('start-moving-21-days', 2, 3, 1, 'marching-in-place', 2, null, null, 60, 20, 'Easy pace first.'),
    ('start-moving-21-days', 2, 3, 2, 'shadow-boxing', 2, null, null, 45, 25, 'Soft elbows.'),
    ('start-moving-21-days', 2, 3, 3, 'wall-sit', 2, null, null, 20, 35, 'Stay above painful range.'),
    ('start-moving-21-days', 2, 5, 1, 'glute-bridge', 2, 10, 15, null, 30, 'Pause at top.'),
    ('start-moving-21-days', 2, 5, 2, 'bird-dog', 2, 8, 10, null, 30, 'Keep hips still.'),
    ('start-moving-21-days', 2, 5, 3, 'childs-pose', 1, null, null, 45, 10, 'Breathe calmly.'),
    ('start-moving-21-days', 3, 1, 1, 'bodyweight-squat', 3, 8, 12, null, 35, 'Use chair regression if needed.'),
    ('start-moving-21-days', 3, 1, 2, 'knee-push-up', 2, 6, 10, null, 40, 'Incline push-up is welcome.'),
    ('start-moving-21-days', 3, 1, 3, 'dead-bug', 2, 8, 10, null, 30, 'Slow reps.'),
    ('start-moving-21-days', 3, 3, 1, 'step-touches', 2, null, null, 60, 20, 'Gentle rhythm.'),
    ('start-moving-21-days', 3, 3, 2, 'shadow-boxing', 2, null, null, 60, 25, 'Relax shoulders.'),
    ('start-moving-21-days', 3, 3, 3, 'mountain-climber', 2, null, null, 25, 40, 'Slow or replace with marching.'),
    ('start-moving-21-days', 3, 5, 1, 'chair-squat', 2, 10, 12, null, 30, 'Controlled depth.'),
    ('start-moving-21-days', 3, 5, 2, 'wall-push-up', 2, 10, 12, null, 30, 'Easy finish.'),
    ('start-moving-21-days', 3, 5, 3, 'hamstring-stretch', 1, null, null, 45, 10, 'Gentle stretch.'),
    ('no-jump-cardio', 1, 1, 1, 'marching-in-place', 3, null, null, 60, 20, 'Steady pace.'),
    ('no-jump-cardio', 1, 1, 2, 'step-touches', 3, null, null, 60, 20, 'Quiet feet.'),
    ('no-jump-cardio', 1, 1, 3, 'calf-raise', 2, 12, 15, null, 25, 'Controlled lower.'),
    ('no-jump-cardio', 1, 3, 1, 'shadow-boxing', 3, null, null, 60, 20, 'Light punches.'),
    ('no-jump-cardio', 1, 3, 2, 'step-touches', 3, null, null, 60, 20, 'Side to side.'),
    ('no-jump-cardio', 1, 3, 3, 'wall-sit', 2, null, null, 25, 40, 'Comfortable height.'),
    ('no-jump-cardio', 1, 5, 1, 'marching-in-place', 2, null, null, 75, 20, 'Smooth pace.'),
    ('no-jump-cardio', 1, 5, 2, 'shadow-boxing', 2, null, null, 60, 20, 'Soft shoulders.'),
    ('no-jump-cardio', 1, 5, 3, 'step-touches', 2, null, null, 75, 20, 'No jumping.'),
    ('mobility-reset', 1, 1, 1, 'shoulder-circles', 1, null, null, 45, 10, 'Small circles.'),
    ('mobility-reset', 1, 1, 2, 'cat-cow', 1, null, null, 60, 10, 'Easy spine motion.'),
    ('mobility-reset', 1, 1, 3, 'childs-pose', 1, null, null, 60, 10, 'Skip if knees dislike it.'),
    ('mobility-reset', 1, 2, 1, 'hip-flexor-stretch', 1, null, null, 45, 10, 'Both sides.'),
    ('mobility-reset', 1, 2, 2, 'hamstring-stretch', 1, null, null, 45, 10, 'Both sides.'),
    ('mobility-reset', 1, 2, 3, 'glute-bridge', 1, 8, 10, null, 20, 'Gentle strength.'),
    ('mobility-reset', 1, 4, 1, 'cat-cow', 1, null, null, 45, 10, 'Relaxed breathing.'),
    ('mobility-reset', 1, 4, 2, 'shoulder-circles', 1, null, null, 45, 10, 'Reverse direction.'),
    ('mobility-reset', 1, 4, 3, 'childs-pose', 1, null, null, 60, 10, 'Easy finish.')
)
insert into public.program_day_exercises (
  program_day_id,
  exercise_id,
  position,
  target_sets,
  target_reps_min,
  target_reps_max,
  target_duration_seconds,
  rest_seconds,
  notes
)
select
  program_days.id,
  exercises.id,
  exercise_seed.position,
  exercise_seed.target_sets,
  exercise_seed.target_reps_min,
  exercise_seed.target_reps_max,
  exercise_seed.target_duration_seconds,
  exercise_seed.rest_seconds,
  exercise_seed.notes
from exercise_seed
join public.programs on programs.slug = exercise_seed.program_slug
join public.program_days on program_days.program_id = programs.id
  and program_days.week_number = exercise_seed.week_number
  and program_days.day_number = exercise_seed.day_number
join public.exercises on exercises.slug = exercise_seed.exercise_slug
on conflict (program_day_id, position) do update set
  exercise_id = excluded.exercise_id,
  target_sets = excluded.target_sets,
  target_reps_min = excluded.target_reps_min,
  target_reps_max = excluded.target_reps_max,
  target_duration_seconds = excluded.target_duration_seconds,
  rest_seconds = excluded.rest_seconds,
  notes = excluded.notes;
