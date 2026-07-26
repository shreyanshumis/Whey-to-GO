const STORAGE_KEY = "whey-to-go-state-v1";
const APP_VERSION = "0.3.1";

const GOALS = ["Build consistency", "Lose weight", "Get stronger", "Improve energy"];
const TIMES = ["10 minutes", "20 minutes", "30 minutes"];
const DAYS = ["3 days", "4 days", "5 days"];
const EQUIPMENT = ["No equipment", "Resistance band", "Dumbbells", "Yoga mat"];
const LEVELS = ["Complete beginner", "Some experience"];

const EXERCISES = [
  {
    id: "bodyweight-squat",
    name: "Bodyweight Squat",
    part: "Lower body",
    difficulty: "Beginner",
    equipment: "No equipment",
    target: "10 reps",
    seconds: 50,
    rest: 35,
    figure: "squat",
    instructions: ["Stand with feet shoulder-width apart.", "Push hips back slowly.", "Keep chest lifted.", "Stand back up with control."],
    mistakes: ["Knees collapsing inward.", "Heels lifting off the floor.", "Rushing the movement."],
    easier: "Chair Squat",
    harder: "Squat with a pause"
  },
  {
    id: "chair-squat",
    name: "Chair Squat",
    part: "Lower body",
    difficulty: "Easy",
    equipment: "Chair",
    target: "8 reps",
    seconds: 45,
    rest: 30,
    figure: "squat",
    instructions: ["Stand in front of a stable chair.", "Sit back until you lightly touch the chair.", "Press through your heels to stand.", "Keep each rep slow."],
    mistakes: ["Dropping hard into the chair.", "Letting knees cave inward.", "Holding your breath."],
    easier: "Sit-to-stand with hands on thighs",
    harder: "Bodyweight Squat"
  },
  {
    id: "glute-bridge",
    name: "Glute Bridge",
    part: "Lower body",
    difficulty: "Beginner",
    equipment: "Yoga mat",
    target: "12 reps",
    seconds: 50,
    rest: 30,
    figure: "plank",
    instructions: ["Lie on your back with knees bent.", "Press feet into the floor.", "Lift hips until your body forms a line.", "Lower slowly."],
    mistakes: ["Arching the lower back.", "Feet too far from the hips.", "Dropping too quickly."],
    easier: "Small-range bridge",
    harder: "Single-leg bridge"
  },
  {
    id: "reverse-lunge",
    name: "Reverse Lunge",
    part: "Lower body",
    difficulty: "Beginner",
    equipment: "No equipment",
    target: "8 each side",
    seconds: 55,
    rest: 40,
    figure: "squat",
    instructions: ["Stand tall with feet under hips.", "Step one foot back.", "Bend both knees gently.", "Return to standing and switch sides."],
    mistakes: ["Front knee drifting far forward.", "Taking a tiny step back.", "Losing balance by moving too fast."],
    easier: "Supported reverse lunge",
    harder: "Alternating lunge"
  },
  {
    id: "step-up",
    name: "Step-Up",
    part: "Lower body",
    difficulty: "Beginner",
    equipment: "Step or stairs",
    target: "8 each side",
    seconds: 55,
    rest: 35,
    figure: "squat",
    instructions: ["Place one foot on a stable step.", "Push through the front foot.", "Stand tall at the top.", "Step down slowly."],
    mistakes: ["Pushing mainly from the back leg.", "Using an unstable surface.", "Letting knee cave inward."],
    easier: "Lower step-up",
    harder: "Slow step-up"
  },
  {
    id: "calf-raise",
    name: "Calf Raise",
    part: "Lower body",
    difficulty: "Easy",
    equipment: "No equipment",
    target: "15 reps",
    seconds: 45,
    rest: 25,
    figure: "stretch",
    instructions: ["Stand tall near a wall.", "Lift heels from the floor.", "Pause briefly at the top.", "Lower with control."],
    mistakes: ["Rolling ankles outward.", "Bouncing quickly.", "Leaning heavily on support."],
    easier: "Seated calf raise",
    harder: "Single-leg calf raise"
  },
  {
    id: "wall-sit",
    name: "Wall Sit",
    part: "Lower body",
    difficulty: "Beginner",
    equipment: "Wall",
    target: "25 seconds",
    seconds: 25,
    rest: 35,
    figure: "squat",
    instructions: ["Lean your back against a wall.", "Walk feet forward slightly.", "Slide down to a comfortable angle.", "Keep breathing steadily."],
    mistakes: ["Dropping too low too soon.", "Holding your breath.", "Knees turning inward."],
    easier: "Higher wall sit",
    harder: "Longer wall sit"
  },
  {
    id: "wall-push-up",
    name: "Wall Push-Up",
    part: "Upper body",
    difficulty: "Easy",
    equipment: "Wall",
    target: "10 reps",
    seconds: 45,
    rest: 30,
    figure: "plank",
    instructions: ["Stand arm's length from a wall.", "Place hands at chest height.", "Bend elbows and bring chest toward wall.", "Push back to start."],
    mistakes: ["Shrugging shoulders.", "Letting hips sag.", "Locking elbows aggressively."],
    easier: "Stand closer to the wall",
    harder: "Incline Push-Up"
  },
  {
    id: "incline-push-up",
    name: "Incline Push-Up",
    part: "Upper body",
    difficulty: "Beginner",
    equipment: "Counter or sofa",
    target: "8 reps",
    seconds: 45,
    rest: 35,
    figure: "plank",
    instructions: ["Place hands on a stable raised surface.", "Step feet back into a straight line.", "Lower chest with control.", "Press back up."],
    mistakes: ["Hips dropping.", "Hands too narrow.", "Rushing the lower phase."],
    easier: "Wall Push-Up",
    harder: "Knee Push-Up"
  },
  {
    id: "knee-push-up",
    name: "Knee Push-Up",
    part: "Upper body",
    difficulty: "Beginner",
    equipment: "Yoga mat",
    target: "6 reps",
    seconds: 45,
    rest: 40,
    figure: "plank",
    instructions: ["Start on hands and knees.", "Walk hands forward until body is long.", "Lower chest between hands.", "Push back up steadily."],
    mistakes: ["Bending at the hips.", "Dropping chest too fast.", "Hands too far forward."],
    easier: "Incline Push-Up",
    harder: "Full push-up"
  },
  {
    id: "shoulder-taps",
    name: "Shoulder Taps",
    part: "Upper body",
    difficulty: "Beginner",
    equipment: "No equipment",
    target: "10 taps",
    seconds: 40,
    rest: 30,
    figure: "plank",
    instructions: ["Start in a high plank or knee plank.", "Tap one shoulder with opposite hand.", "Set hand down and switch.", "Keep hips as still as possible."],
    mistakes: ["Rocking side to side.", "Letting hips sag.", "Moving too fast."],
    easier: "Knee shoulder taps",
    harder: "Slow full-plank taps"
  },
  {
    id: "superman-hold",
    name: "Superman Hold",
    part: "Upper body",
    difficulty: "Beginner",
    equipment: "Yoga mat",
    target: "20 seconds",
    seconds: 25,
    rest: 30,
    figure: "stretch",
    instructions: ["Lie face down.", "Reach arms forward.", "Lift chest and legs slightly.", "Hold while breathing."],
    mistakes: ["Craning the neck.", "Lifting too high.", "Holding breath."],
    easier: "Lift arms only",
    harder: "Superman pulses"
  },
  {
    id: "band-row",
    name: "Resistance-Band Row",
    part: "Upper body",
    difficulty: "Beginner",
    equipment: "Resistance band",
    target: "12 reps",
    seconds: 50,
    rest: 35,
    figure: "stretch",
    instructions: ["Anchor the band safely.", "Hold both handles.", "Pull elbows toward ribs.", "Return slowly."],
    mistakes: ["Shrugging shoulders.", "Snapping the band back.", "Using an unsafe anchor."],
    easier: "Lighter band row",
    harder: "Pause band row"
  },
  {
    id: "dead-bug",
    name: "Dead Bug",
    part: "Core",
    difficulty: "Beginner",
    equipment: "Yoga mat",
    target: "8 each side",
    seconds: 50,
    rest: 30,
    figure: "plank",
    instructions: ["Lie on your back.", "Lift knees over hips.", "Reach opposite arm and leg away.", "Return and switch sides."],
    mistakes: ["Lower back arching.", "Moving too quickly.", "Holding breath."],
    easier: "Toe taps",
    harder: "Longer reach dead bug"
  },
  {
    id: "bird-dog",
    name: "Bird Dog",
    part: "Core",
    difficulty: "Beginner",
    equipment: "Yoga mat",
    target: "8 each side",
    seconds: 50,
    rest: 30,
    figure: "plank",
    instructions: ["Start on hands and knees.", "Reach opposite arm and leg.", "Pause with hips level.", "Return and switch."],
    mistakes: ["Twisting hips open.", "Arching lower back.", "Looking up too much."],
    easier: "Leg-only bird dog",
    harder: "Pause for three seconds"
  },
  {
    id: "plank",
    name: "Plank",
    part: "Core",
    difficulty: "Beginner",
    equipment: "Yoga mat",
    target: "20 seconds",
    seconds: 25,
    rest: 35,
    figure: "plank",
    instructions: ["Set elbows under shoulders.", "Step feet back.", "Squeeze glutes gently.", "Breathe through the hold."],
    mistakes: ["Hips sagging.", "Holding breath.", "Shoulders creeping to ears."],
    easier: "Knee Plank",
    harder: "Longer plank"
  },
  {
    id: "knee-plank",
    name: "Knee Plank",
    part: "Core",
    difficulty: "Easy",
    equipment: "Yoga mat",
    target: "20 seconds",
    seconds: 25,
    rest: 30,
    figure: "plank",
    instructions: ["Set elbows under shoulders.", "Keep knees on the floor.", "Make a straight line from shoulders to knees.", "Breathe slowly."],
    mistakes: ["Sitting hips back.", "Letting belly drop.", "Looking forward too much."],
    easier: "Tabletop brace",
    harder: "Plank"
  },
  {
    id: "mountain-climber",
    name: "Mountain Climber",
    part: "Core",
    difficulty: "Beginner",
    equipment: "No equipment",
    target: "20 seconds",
    seconds: 25,
    rest: 35,
    figure: "plank",
    instructions: ["Start in a high plank.", "Bring one knee toward chest.", "Return and switch.", "Keep it controlled."],
    mistakes: ["Bouncing hips high.", "Moving faster than form allows.", "Hands too far forward."],
    easier: "Slow mountain climber",
    harder: "Faster mountain climber"
  },
  {
    id: "leg-raises",
    name: "Leg Raises",
    part: "Core",
    difficulty: "Beginner",
    equipment: "Yoga mat",
    target: "8 reps",
    seconds: 45,
    rest: 35,
    figure: "plank",
    instructions: ["Lie on your back.", "Keep legs together.", "Lower legs only as far as control allows.", "Lift back up slowly."],
    mistakes: ["Lower back arching.", "Dropping legs quickly.", "Holding breath."],
    easier: "Bent-knee leg raise",
    harder: "Slower leg raise"
  },
  {
    id: "march-in-place",
    name: "March in Place",
    part: "Cardio",
    difficulty: "Easy",
    equipment: "No equipment",
    target: "45 seconds",
    seconds: 45,
    rest: 20,
    figure: "stretch",
    instructions: ["Stand tall.", "Lift one knee at a time.", "Swing arms naturally.", "Keep a steady pace."],
    mistakes: ["Slouching.", "Landing heavily.", "Forgetting to breathe."],
    easier: "Slower march",
    harder: "High knees"
  },
  {
    id: "jumping-jacks",
    name: "Jumping Jacks",
    part: "Cardio",
    difficulty: "Beginner",
    equipment: "No equipment",
    target: "30 seconds",
    seconds: 30,
    rest: 30,
    figure: "stretch",
    instructions: ["Start standing tall.", "Jump feet out as arms go overhead.", "Jump feet back together.", "Land softly."],
    mistakes: ["Landing loudly.", "Locking knees.", "Moving through discomfort."],
    easier: "Step touches",
    harder: "Longer interval"
  },
  {
    id: "high-knees",
    name: "High Knees",
    part: "Cardio",
    difficulty: "Beginner",
    equipment: "No equipment",
    target: "25 seconds",
    seconds: 25,
    rest: 30,
    figure: "stretch",
    instructions: ["Stand tall.", "Lift knees one at a time.", "Pump arms lightly.", "Choose a pace you can control."],
    mistakes: ["Leaning far back.", "Stomping feet.", "Going too fast too early."],
    easier: "March in Place",
    harder: "Faster high knees"
  },
  {
    id: "step-touches",
    name: "Step Touches",
    part: "Cardio",
    difficulty: "Easy",
    equipment: "No equipment",
    target: "45 seconds",
    seconds: 45,
    rest: 20,
    figure: "stretch",
    instructions: ["Step right and tap left foot in.", "Step left and tap right foot in.", "Keep knees soft.", "Add easy arm swings."],
    mistakes: ["Twisting knees.", "Moving too wide.", "Tensing shoulders."],
    easier: "Small step touches",
    harder: "Faster step touches"
  },
  {
    id: "shadow-boxing",
    name: "Shadow Boxing",
    part: "Cardio",
    difficulty: "Beginner",
    equipment: "No equipment",
    target: "40 seconds",
    seconds: 40,
    rest: 25,
    figure: "stretch",
    instructions: ["Stand with soft knees.", "Punch forward lightly.", "Alternate hands.", "Keep shoulders relaxed."],
    mistakes: ["Locking elbows.", "Holding breath.", "Twisting aggressively."],
    easier: "Slow shadow boxing",
    harder: "Longer round"
  },
  {
    id: "cat-cow",
    name: "Cat-Cow Stretch",
    part: "Mobility",
    difficulty: "Easy",
    equipment: "Yoga mat",
    target: "45 seconds",
    seconds: 45,
    rest: 15,
    figure: "plank",
    instructions: ["Start on hands and knees.", "Round your back gently.", "Then lower belly and lift chest.", "Move with your breath."],
    mistakes: ["Forcing the range.", "Moving too quickly.", "Locking elbows."],
    easier: "Smaller range cat-cow",
    harder: "Longer flow"
  },
  {
    id: "childs-pose",
    name: "Child's Pose",
    part: "Mobility",
    difficulty: "Easy",
    equipment: "Yoga mat",
    target: "45 seconds",
    seconds: 45,
    rest: 15,
    figure: "stretch",
    instructions: ["Kneel on the floor.", "Sit hips back toward heels.", "Reach arms forward.", "Breathe into your back."],
    mistakes: ["Forcing hips down.", "Holding breath.", "Ignoring knee discomfort."],
    easier: "Place cushion under hips",
    harder: "Side reach child's pose"
  },
  {
    id: "hip-flexor-stretch",
    name: "Hip Flexor Stretch",
    part: "Mobility",
    difficulty: "Easy",
    equipment: "Yoga mat",
    target: "30 seconds each side",
    seconds: 60,
    rest: 15,
    figure: "squat",
    instructions: ["Start in a half-kneeling position.", "Tuck hips slightly.", "Shift forward gently.", "Switch sides halfway."],
    mistakes: ["Arching lower back.", "Pushing into pain.", "Leaning too far forward."],
    easier: "Standing hip flexor stretch",
    harder: "Reach arm overhead"
  },
  {
    id: "shoulder-circles",
    name: "Shoulder Circles",
    part: "Mobility",
    difficulty: "Easy",
    equipment: "No equipment",
    target: "40 seconds",
    seconds: 40,
    rest: 15,
    figure: "stretch",
    instructions: ["Stand or sit tall.", "Make slow circles with shoulders.", "Reverse direction halfway.", "Keep jaw relaxed."],
    mistakes: ["Rushing circles.", "Holding neck tension.", "Lifting shoulders to ears."],
    easier: "Smaller circles",
    harder: "Add arm circles"
  },
  {
    id: "hamstring-stretch",
    name: "Hamstring Stretch",
    part: "Mobility",
    difficulty: "Easy",
    equipment: "No equipment",
    target: "30 seconds each side",
    seconds: 60,
    rest: 15,
    figure: "stretch",
    instructions: ["Place one heel forward.", "Hinge gently at hips.", "Keep back long.", "Switch sides halfway."],
    mistakes: ["Rounding deeply.", "Locking the knee hard.", "Bouncing."],
    easier: "Seated hamstring stretch",
    harder: "Longer hold"
  }
];

const WORKOUTS = {
  fullBodyBasics: {
    id: "fullBodyBasics",
    name: "Full Body Basics",
    duration: 18,
    focus: "Strength",
    exerciseIds: ["march-in-place", "chair-squat", "wall-push-up", "glute-bridge", "dead-bug", "cat-cow"]
  },
  coreMobility: {
    id: "coreMobility",
    name: "Core + Mobility",
    duration: 16,
    focus: "Core",
    exerciseIds: ["cat-cow", "bird-dog", "knee-plank", "dead-bug", "childs-pose", "hamstring-stretch"]
  },
  fullBodyStrength: {
    id: "fullBodyStrength",
    name: "Full Body Strength",
    duration: 20,
    focus: "Strength",
    exerciseIds: ["march-in-place", "bodyweight-squat", "incline-push-up", "reverse-lunge", "plank", "shoulder-circles"]
  },
  lowImpactFatLoss: {
    id: "lowImpactFatLoss",
    name: "No-Jump Fat-Loss",
    duration: 21,
    focus: "Cardio",
    exerciseIds: ["march-in-place", "step-touches", "shadow-boxing", "step-up", "mountain-climber", "calf-raise"]
  },
  mobilityStretch: {
    id: "mobilityStretch",
    name: "Beginner Mobility",
    duration: 14,
    focus: "Mobility",
    exerciseIds: ["shoulder-circles", "cat-cow", "childs-pose", "hip-flexor-stretch", "hamstring-stretch"]
  },
  lowEnergy: {
    id: "lowEnergy",
    name: "Low-Energy Reset",
    duration: 7,
    focus: "Gentle",
    exerciseIds: ["shoulder-circles", "march-in-place", "cat-cow", "childs-pose"]
  }
};

const PLANS = [
  {
    id: "start-moving",
    name: "Start Moving",
    daysPerWeek: 3,
    description: "Best first plan for building a repeatable habit.",
    schedule: [
      { day: "Monday", workoutId: "fullBodyBasics" },
      { day: "Wednesday", workoutId: "coreMobility" },
      { day: "Friday", workoutId: "fullBodyStrength" }
    ]
  },
  {
    id: "consistency-21",
    name: "21-Day Consistency Challenge",
    daysPerWeek: 5,
    description: "Short sessions that grow gradually across three weeks.",
    schedule: [
      { day: "Monday", workoutId: "fullBodyBasics" },
      { day: "Tuesday", workoutId: "mobilityStretch" },
      { day: "Wednesday", workoutId: "coreMobility" },
      { day: "Thursday", workoutId: "lowEnergy" },
      { day: "Friday", workoutId: "fullBodyStrength" }
    ]
  },
  {
    id: "no-jump-fat-loss",
    name: "No-Jump Fat-Loss",
    daysPerWeek: 4,
    description: "Apartment-friendly cardio and strength without jumping.",
    schedule: [
      { day: "Monday", workoutId: "lowImpactFatLoss" },
      { day: "Tuesday", workoutId: "mobilityStretch" },
      { day: "Thursday", workoutId: "fullBodyBasics" },
      { day: "Saturday", workoutId: "coreMobility" }
    ]
  },
  {
    id: "mobility-stretch",
    name: "Beginner Mobility and Stretching",
    daysPerWeek: 3,
    description: "Simple movement for stiffness, desk fatigue, or restart days.",
    schedule: [
      { day: "Monday", workoutId: "mobilityStretch" },
      { day: "Wednesday", workoutId: "coreMobility" },
      { day: "Friday", workoutId: "mobilityStretch" }
    ]
  }
];

const NAV_ITEMS = [
  ["home", "Home", "H"],
  ["today", "Workout", "W"],
  ["progress", "Progress", "P"],
  ["library", "Library", "L"],
  ["reminders", "Reminders", "R"],
  ["profile", "Profile", "U"]
];

let state = loadState();
let view = state.profile ? "home" : "onboarding";
let onboardingStep = 0;
let activeWorkout = null;
let activeExerciseIndex = 0;
let workoutLog = [];
let timer = { running: false, mode: "exercise", remaining: 0, interval: null };
let libraryFilter = "All";
let librarySearch = "";
let selectedExerciseId = null;
let toastTimer = null;

function defaultState() {
  return {
    profile: null,
    selectedPlanId: null,
    sessions: [],
    reminders: { enabled: false, time: "18:30", days: ["Monday", "Wednesday", "Friday"] },
    difficultyByExercise: {},
    analytics: [],
    appVersion: APP_VERSION,
    createdAt: new Date().toISOString()
  };
}

function loadState() {
  try {
    const loaded = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return { ...defaultState(), ...loaded, reminders: { ...defaultState().reminders, ...(loaded.reminders || {}) } };
  } catch {
    return defaultState();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function $(selector) {
  return document.querySelector(selector);
}

function todayKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function dayName(date = new Date()) {
  return date.toLocaleDateString(undefined, { weekday: "long" });
}

function shortDate(date = new Date()) {
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function getPlan() {
  return PLANS.find((plan) => plan.id === state.selectedPlanId) || PLANS[0];
}

function getExercise(id) {
  return EXERCISES.find((exercise) => exercise.id === id);
}

function getExerciseByName(name) {
  return EXERCISES.find((exercise) => exercise.name.toLowerCase() === name.toLowerCase());
}

function getWorkout(id) {
  return WORKOUTS[id];
}

function workoutExercises(workout) {
  return workout.exerciseIds.map(getExercise).filter(Boolean);
}

function adaptedExerciseId(exerciseId) {
  const exercise = getExercise(exerciseId);
  const rating = state.difficultyByExercise[exerciseId];
  if (!exercise || !rating) return exerciseId;
  if (rating === "too_hard") return getExerciseByName(exercise.easier)?.id || exerciseId;
  if (rating === "too_easy") return getExerciseByName(exercise.harder)?.id || exerciseId;
  return exerciseId;
}

function adaptWorkout(workout) {
  const exerciseIds = workout.exerciseIds.map(adaptedExerciseId);
  return { ...workout, exerciseIds, adaptedFromId: workout.id };
}

function adaptationCount(workout) {
  return workout.exerciseIds.filter((exerciseId) => adaptedExerciseId(exerciseId) !== exerciseId).length;
}

function getTodayWorkout() {
  const plan = getPlan();
  const day = dayName();
  const scheduled = plan.schedule.find((item) => item.day === day) || plan.schedule[state.sessions.length % plan.schedule.length];
  return adaptWorkout(getWorkout(scheduled.workoutId));
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function completedSessions() {
  return state.sessions.filter((session) => session.completed);
}

function completedToday() {
  const key = todayKey();
  return completedSessions().some((session) => session.date === key);
}

function startOfWeek(date = new Date()) {
  const copy = new Date(date);
  const day = copy.getDay();
  const diff = copy.getDate() - day + (day === 0 ? -6 : 1);
  copy.setDate(diff);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function weeklySessions() {
  const start = startOfWeek();
  return completedSessions().filter((session) => new Date(session.completedAt) >= start);
}

function streakCount() {
  const dates = [...new Set(completedSessions().map((session) => session.date))].sort().reverse();
  if (!dates.length) return 0;
  let cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  let streak = 0;
  const today = todayKey(cursor);
  if (!dates.includes(today)) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (dates.includes(todayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function longestStreak() {
  const dates = [...new Set(completedSessions().map((session) => session.date))].sort();
  let best = 0;
  let current = 0;
  let previous = null;
  dates.forEach((value) => {
    const date = new Date(value);
    if (!previous) {
      current = 1;
    } else {
      const diff = Math.round((date - previous) / 86400000);
      current = diff === 1 ? current + 1 : 1;
    }
    best = Math.max(best, current);
    previous = date;
  });
  return best;
}

function minutesExercised() {
  return completedSessions().reduce((sum, session) => sum + (session.minutes || 0), 0);
}

function assignedPlan(profile) {
  const dayCount = parseInt(profile.days, 10);
  if (profile.goal === "Lose weight") return "no-jump-fat-loss";
  if (profile.goal === "Improve energy") return "mobility-stretch";
  if (dayCount >= 5) return "consistency-21";
  return "start-moving";
}

function track(event, properties = {}) {
  state.analytics = [
    ...(state.analytics || []),
    { event, properties, createdAt: new Date().toISOString() }
  ].slice(-80);
}

function render() {
  const app = document.getElementById("app");
  if (view === "player") {
    app.innerHTML = renderPlayer();
    bindPlayer();
    return;
  }

  app.innerHTML = `
    <div class="app-shell">
      ${renderSidebar()}
      <main class="main">${renderScreen()}</main>
      ${renderMobileNav()}
    </div>
  `;
  bindShell();
}

function renderSidebar() {
  const streak = streakCount();
  return `
    <aside class="sidebar">
      <div class="brand">
        <div class="brand-mark">WTG</div>
        <div>
          <h1>Whey To Go</h1>
          <span>Home workouts</span>
        </div>
      </div>
      <nav class="nav">${NAV_ITEMS.map(([id, label, icon]) => navButton(id, label, icon)).join("")}</nav>
      <div class="side-stat">
        <strong>${streak}</strong>
        <span>day current streak</span>
      </div>
    </aside>
  `;
}

function renderMobileNav() {
  return `<nav class="mobile-nav">${NAV_ITEMS.map(([id, label, icon]) => navButton(id, label, icon, true)).join("")}</nav>`;
}

function navButton(id, label, icon, compact = false) {
  return `
    <button class="${view === id ? "active" : ""}" data-view="${id}" title="${label}" aria-label="${label}">
      <span class="nav-icon">${icon}</span>${compact ? "" : `<span>${label}</span>`}
    </button>
  `;
}

function renderScreen() {
  if (view === "onboarding") return renderOnboarding();
  if (view === "today") return renderToday();
  if (view === "progress") return renderProgress();
  if (view === "library") return renderLibrary();
  if (view === "reminders") return renderReminders();
  if (view === "profile") return renderProfile();
  if (view === "summary") return renderSummary();
  return renderHome();
}

function renderOnboarding() {
  const questions = [
    { key: "goal", title: "What is your goal?", options: GOALS },
    { key: "time", title: "How much time do you have?", options: TIMES },
    { key: "days", title: "How many days per week?", options: DAYS },
    { key: "equipment", title: "Do you have equipment?", options: EQUIPMENT },
    { key: "level", title: "Current level?", options: LEVELS }
  ];
  const draft = state.profile || {};
  const current = questions[onboardingStep];
  const complete = questions.every((question) => draft[question.key]);
  return `
    <section class="screen">
      <div class="topbar">
        <div>
          <p class="eyebrow">Start simple</p>
          <h2>Your plan starts with today.</h2>
          <p class="subtle">Short home workouts, clear instructions, easier options, and progress that does not depend on a scale.</p>
        </div>
      </div>
      <div class="grid two">
        <div class="panel">
          <div class="stepper">
            <span>Question ${onboardingStep + 1} of ${questions.length}</span>
            <span>${Math.round(((onboardingStep + 1) / questions.length) * 100)}%</span>
          </div>
          <div class="bar"><div class="bar-fill" style="--value:${((onboardingStep + 1) / questions.length) * 100}%"></div></div>
          <div class="split-line"></div>
          <h3>${current.title}</h3>
          <div class="choice-grid">
            ${current.options.map((option) => `
              <button class="choice ${draft[current.key] === option ? "selected" : ""}" data-onboarding-choice="${current.key}" data-value="${option}">${option}</button>
            `).join("")}
          </div>
          <div class="split-line"></div>
          <div class="actions">
            <button class="btn secondary" data-onboarding-back ${onboardingStep === 0 ? "disabled" : ""}>Back</button>
            <button class="btn" data-onboarding-next ${!draft[current.key] ? "disabled" : ""}>${onboardingStep === questions.length - 1 ? "Create Plan" : "Next"}</button>
          </div>
        </div>
        <div class="figure-panel green">
          <div class="mat"></div>
          <div class="person stretch">${personParts()}</div>
        </div>
      </div>
      ${complete ? `<div class="panel safety"><strong>Safety note:</strong> Stop if you feel sharp pain, dizziness, chest pain, or unusual shortness of breath. This app provides general fitness guidance and is not medical advice.</div>` : ""}
    </section>
  `;
}

function renderHome() {
  const workout = getTodayWorkout();
  const plan = getPlan();
  const weekDone = weeklySessions().length;
  const name = state.profile?.name || "Shrey";
  const adaptations = adaptationCount(getWorkout(workout.adaptedFromId || workout.id));
  return `
    <section class="screen">
      <div class="topbar">
        <div>
          <p class="eyebrow">${shortDate()}</p>
          <h2>${getGreeting()}, ${name}</h2>
        </div>
        <button class="btn secondary" data-view="profile">Profile</button>
      </div>
      <div class="today-panel panel">
        <div class="today-copy">
          <div>
            <p class="eyebrow">Today's workout</p>
            <h3 class="today-title">${workout.name}</h3>
            <p class="subtle">${completedToday() ? "Done for today. A gentle reset is still available if you want movement without pressure." : "A short guided session matched to your beginner plan."}</p>
            <div class="meta-row">
              <span class="pill">${workout.duration} min</span>
              <span class="pill">${workout.focus}</span>
              <span class="pill">${workoutExercises(workout).length} exercises</span>
              <span class="pill">${plan.name}</span>
              ${adaptations ? `<span class="pill">${adaptations} adapted</span>` : ""}
            </div>
          </div>
          <div class="actions">
            <button class="btn" data-start-workout="${workout.id}">${completedToday() ? "Do Another Session" : "Start Workout"}</button>
            <button class="btn secondary" data-start-workout="lowEnergy">Low-Energy Mode</button>
          </div>
        </div>
        <div class="figure-panel warm">
          <div class="mat"></div>
          <div class="person squat">${personParts()}</div>
        </div>
      </div>
      <div class="grid three">
        <div class="stat-card"><p class="eyebrow">Current streak</p><h3>${streakCount()} days</h3><p class="subtle">Keep the chain friendly, not stressful.</p></div>
        <div class="stat-card"><p class="eyebrow">This week</p><h3>${weekDone} of ${plan.daysPerWeek}</h3><p class="subtle">Weekly completion is the main progress signal.</p></div>
        <div class="stat-card"><p class="eyebrow">Total minutes</p><h3>${minutesExercised()} min</h3><p class="subtle">${completedSessions().length} completed workouts logged offline.</p></div>
      </div>
      <div class="panel">
        <div class="topbar">
          <div><p class="eyebrow">Plan</p><h3>${plan.name}</h3><p class="subtle">${plan.description}</p></div>
          <button class="btn secondary" data-view="progress">View Progress</button>
        </div>
        <div class="workout-list">
          ${plan.schedule.map((item) => {
            const itemWorkout = getWorkout(item.workoutId);
            return `<div class="workout-card"><div><h3>${item.day}: ${itemWorkout.name}</h3><p class="subtle">${itemWorkout.duration} min - ${itemWorkout.focus}</p></div><button class="btn secondary" data-start-workout="${itemWorkout.id}">Open</button></div>`;
          }).join("")}
        </div>
      </div>
    </section>
  `;
}

function renderToday() {
  const workout = getTodayWorkout();
  const exercises = workoutExercises(workout);
  const adaptations = adaptationCount(getWorkout(workout.adaptedFromId || workout.id));
  return `
    <section class="screen">
      <div class="topbar">
        <div>
          <p class="eyebrow">Guided workout</p>
          <h2>${workout.name}</h2>
          <p class="subtle">${workout.duration} minutes - ${workout.focus} - ${exercises.length} exercises${adaptations ? ` - ${adaptations} adapted from feedback` : ""}</p>
        </div>
        <div class="actions">
          <button class="btn" data-start-workout="${workout.id}">Start</button>
          <button class="btn secondary" data-start-workout="lowEnergy">Low Energy</button>
        </div>
      </div>
      <div class="grid two">
        <div class="panel">
          <h3>Workout flow</h3>
          <div class="workout-list">
            ${exercises.map((exercise, index) => renderWorkoutExercise(exercise, index)).join("")}
          </div>
        </div>
        <div class="panel safety">
          <h3>Move safely</h3>
          <p class="subtle">Stop if you feel sharp pain, dizziness, chest pain, or unusual shortness of breath. Rest longer whenever you need it.</p>
          <div class="split-line"></div>
          <h3>Too difficult?</h3>
          <p class="subtle">Use the easier version shown in the player. Marking an exercise too hard will make the next session gentler.</p>
        </div>
      </div>
    </section>
  `;
}

function renderWorkoutExercise(exercise, index) {
  const rating = state.difficultyByExercise[exercise.id];
  return `
    <div class="workout-card">
      <div>
        <h3>${index + 1}. ${exercise.name}</h3>
        <p class="subtle">${exercise.target} - rest ${exercise.rest}s - easier: ${exercise.easier}${rating ? ` - last: ${rating}` : ""}</p>
      </div>
      <span class="pill">${exercise.part}</span>
    </div>
  `;
}

function renderPlayer() {
  if (!activeWorkout) return "";
  const exercises = workoutExercises(activeWorkout);
  const exercise = exercises[activeExerciseIndex];
  const isRest = timer.mode === "rest";
  const percent = Math.round(((activeExerciseIndex + (isRest ? 0.5 : 0)) / exercises.length) * 100);
  return `
    <main class="main">
      <section class="player">
        <div class="figure-panel ${exercise.part === "Mobility" ? "green" : exercise.part === "Cardio" ? "warm" : ""}">
          <div class="mat"></div>
          <div class="person ${exercise.figure}">${personParts()}</div>
        </div>
        <div class="panel">
          <div class="topbar">
            <div>
              <p class="eyebrow">${activeWorkout.name}</p>
              <h2>${isRest ? "Rest" : exercise.name}</h2>
              <p class="subtle">Exercise ${activeExerciseIndex + 1} of ${exercises.length} - ${percent}% complete</p>
            </div>
            <button class="icon-btn" data-exit-player title="Close" aria-label="Close">X</button>
          </div>
          <div class="bar"><div class="bar-fill" style="--value:${percent}%"></div></div>
          <div class="timer">
            <div>
              <strong>${timer.remaining}</strong>
              <span>${isRest ? "seconds rest" : exercise.target}</span>
            </div>
          </div>
          <div class="actions">
            <button class="btn" data-toggle-timer>${timer.running ? "Pause" : "Start"}</button>
            <button class="btn secondary" data-complete-exercise>${isRest ? "Skip Rest" : "Done"}</button>
            <button class="btn ghost" data-skip-exercise>Skip</button>
          </div>
          ${isRest ? renderRestContent(exercise) : renderExerciseContent(exercise)}
        </div>
      </section>
    </main>
  `;
}

function renderRestContent(exercise) {
  return `
    <div class="split-line"></div>
    <h3>Next up</h3>
    <p class="subtle">Shake out your arms and legs. Longer rest is always allowed.</p>
    <div class="difficulty-row">
      <button class="choice" data-rate="${exercise.id}" data-value="too_easy">Too easy</button>
      <button class="choice" data-rate="${exercise.id}" data-value="just_right">Just right</button>
      <button class="choice" data-rate="${exercise.id}" data-value="too_hard">Too hard</button>
    </div>
  `;
}

function renderExerciseContent(exercise) {
  return `
    <div class="split-line"></div>
    <div class="grid two">
      <div>
        <h3>How to do it</h3>
        <ol class="instruction-list">${exercise.instructions.map((item) => `<li>${item}</li>`).join("")}</ol>
      </div>
      <div>
        <h3>Common mistakes</h3>
        <ul class="mistake-list">${exercise.mistakes.map((item) => `<li>${item}</li>`).join("")}</ul>
      </div>
    </div>
    <div class="split-line"></div>
    <div class="actions">
      <button class="btn secondary" data-modify-exercise="${exercise.id}">Try ${exercise.easier}</button>
      <button class="btn secondary" data-hard-version="${exercise.id}">${exercise.harder}</button>
    </div>
  `;
}

function renderSummary() {
  const last = state.sessions[state.sessions.length - 1];
  return `
    <section class="screen">
      <div class="panel summary-hero">
        <p class="eyebrow">Workout complete</p>
        <div class="summary-number">${streakCount()}</div>
        <h2>day streak</h2>
        <p class="subtle">${last?.name || "Workout"} logged for ${last?.minutes || 0} minutes.</p>
        <div class="actions" style="justify-content:center">
          <button class="btn" data-view="home">Back Home</button>
          <button class="btn secondary" data-view="progress">View Progress</button>
        </div>
      </div>
      <div class="grid three">
        <div class="stat-card"><p class="eyebrow">Completed</p><h3>${last?.completedCount || 0}</h3><p class="subtle">exercises finished</p></div>
        <div class="stat-card"><p class="eyebrow">Skipped</p><h3>${last?.skippedCount || 0}</h3><p class="subtle">exercises skipped</p></div>
        <div class="stat-card"><p class="eyebrow">Total workouts</p><h3>${completedSessions().length}</h3><p class="subtle">sessions saved</p></div>
      </div>
    </section>
  `;
}

function renderProgress() {
  const plan = getPlan();
  const week = weekDays();
  const doneDates = new Set(completedSessions().map((session) => session.date));
  const completion = Math.min(100, Math.round((weeklySessions().length / plan.daysPerWeek) * 100));
  const unlocked = new Set(completedSessions().flatMap((session) => session.exerciseIds || [])).size;
  return `
    <section class="screen">
      <div class="topbar">
        <div>
          <p class="eyebrow">Progress</p>
          <h2>Consistency you can see.</h2>
          <p class="subtle">Only beginner-friendly metrics: workouts, minutes, streaks, completion, and unlocked exercises.</p>
        </div>
      </div>
      <div class="grid three">
        <div class="stat-card"><p class="eyebrow">Current streak</p><h3>${streakCount()} days</h3><p class="subtle">Longest: ${longestStreak()} days</p></div>
        <div class="stat-card"><p class="eyebrow">Weekly completion</p><h3>${completion}%</h3><p class="subtle">${weeklySessions().length} of ${plan.daysPerWeek} workouts</p></div>
        <div class="stat-card"><p class="eyebrow">Exercises unlocked</p><h3>${unlocked}</h3><p class="subtle">out of ${EXERCISES.length} beginner moves</p></div>
      </div>
      <div class="panel">
        <h3>This week</h3>
        <div class="progress-strip">
          ${week.map((date) => `<div class="day-dot ${doneDates.has(todayKey(date)) ? "done" : ""} ${todayKey(date) === todayKey() ? "today" : ""}">${date.toLocaleDateString(undefined, { weekday: "short" })}</div>`).join("")}
        </div>
      </div>
      <div class="panel">
        <h3>Workout history</h3>
        <div class="workout-list">
          ${completedSessions().slice().reverse().map((session) => `
            <div class="workout-card"><div><h3>${session.name}</h3><p class="subtle">${session.date} - ${session.minutes} min - ${session.rating || "not rated"}</p></div><span class="pill">${session.completedCount} done</span></div>
          `).join("") || `<div class="empty">No workouts logged yet.</div>`}
        </div>
      </div>
    </section>
  `;
}

function weekDays() {
  const start = startOfWeek();
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return date;
  });
}

function renderLibrary() {
  const parts = ["All", ...new Set(EXERCISES.map((exercise) => exercise.part))];
  const query = librarySearch.trim().toLowerCase();
  const selected = selectedExerciseId ? getExercise(selectedExerciseId) : null;
  const filtered = EXERCISES.filter((exercise) => {
    const matchesPart = libraryFilter === "All" || exercise.part === libraryFilter;
    const matchesQuery = !query || [exercise.name, exercise.part, exercise.equipment].some((value) => value.toLowerCase().includes(query));
    return matchesPart && matchesQuery;
  });
  return `
    <section class="screen">
      <div class="topbar">
        <div>
          <p class="eyebrow">Exercise library</p>
          <h2>${EXERCISES.length} beginner moves.</h2>
          <p class="subtle">Each exercise includes instructions, mistakes, and easier or harder options.</p>
        </div>
      </div>
      <div class="library-tools">
        <input class="search" value="${escapeHtml(librarySearch)}" data-library-search placeholder="Search exercises">
        <select class="select" data-library-filter>${parts.map((part) => `<option ${part === libraryFilter ? "selected" : ""}>${part}</option>`).join("")}</select>
      </div>
      ${selected ? renderExerciseDetail(selected) : ""}
      <div class="exercise-list">
        ${filtered.map(renderExerciseCard).join("") || `<div class="empty">No exercises match your filters.</div>`}
      </div>
    </section>
  `;
}

function renderExerciseDetail(exercise) {
  return `
    <div class="panel exercise-detail">
      <div class="topbar">
        <div>
          <p class="eyebrow">${exercise.part} - ${exercise.difficulty}</p>
          <h3>${exercise.name}</h3>
          <p class="subtle">${exercise.target} - ${exercise.equipment}</p>
        </div>
        <button class="icon-btn" data-close-exercise title="Close" aria-label="Close">X</button>
      </div>
      <div class="grid two">
        <div>
          <h3>Instructions</h3>
          <ol class="instruction-list">${exercise.instructions.map((item) => `<li>${item}</li>`).join("")}</ol>
        </div>
        <div>
          <h3>Common mistakes</h3>
          <ul class="mistake-list">${exercise.mistakes.map((item) => `<li>${item}</li>`).join("")}</ul>
        </div>
      </div>
      <div class="meta-row">
        <span class="pill">Easier: ${exercise.easier}</span>
        <span class="pill">Harder: ${exercise.harder}</span>
        <span class="pill">Last rating: ${state.difficultyByExercise[exercise.id] || "not rated"}</span>
      </div>
    </div>
  `;
}

function renderExerciseCard(exercise) {
  return `
    <article class="exercise-card">
      <div class="mini-figure"></div>
      <div>
        <h3>${exercise.name}</h3>
        <p class="subtle">${exercise.part} - ${exercise.difficulty} - ${exercise.equipment}</p>
        <div class="meta-row">
          <span class="pill">Easier: ${exercise.easier}</span>
          <span class="pill">Harder: ${exercise.harder}</span>
          <button class="btn secondary compact" data-open-exercise="${exercise.id}">Details</button>
        </div>
      </div>
    </article>
  `;
}

function renderProfile() {
  const profile = state.profile || {};
  const recentEvents = (state.analytics || []).slice(-8).reverse();
  return `
    <section class="screen">
      <div class="topbar">
        <div>
          <p class="eyebrow">Profile</p>
          <h2>Tune the plan without starting over.</h2>
          <p class="subtle">These settings update the workouts while keeping your streak and history intact.</p>
        </div>
      </div>
      <div class="grid two">
        <div class="panel">
          <h3>Beginner setup</h3>
          ${renderProfileField("goal", "Goal", GOALS, profile.goal)}
          ${renderProfileField("time", "Time available", TIMES, profile.time)}
          ${renderProfileField("days", "Days per week", DAYS, profile.days)}
          ${renderProfileField("equipment", "Equipment", EQUIPMENT, profile.equipment)}
          ${renderProfileField("level", "Level", LEVELS, profile.level)}
          <div class="split-line"></div>
          <h3>Workout plan</h3>
          <div class="choice-grid">
            ${PLANS.map((plan) => `
              <button class="choice ${state.selectedPlanId === plan.id ? "selected" : ""}" data-plan-select="${plan.id}">
                ${plan.name}<br><span class="subtle">${plan.daysPerWeek} days/week</span>
              </button>
            `).join("")}
          </div>
          <div class="split-line"></div>
          <div class="actions">
            <button class="btn secondary" data-recommend-plan>Use Recommended Plan</button>
            <button class="btn ghost" data-reset-profile>Restart Onboarding</button>
          </div>
        </div>
        <div class="panel">
          <h3>Local analytics</h3>
          <p class="subtle">Recent product events saved on this device for debugging and project metrics.</p>
          <div class="workout-list">
            ${recentEvents.map((item) => `<div class="step-card"><strong>${item.event}</strong><p class="subtle">${new Date(item.createdAt).toLocaleString()}</p></div>`).join("") || `<div class="empty">No events recorded yet.</div>`}
          </div>
          <div class="split-line"></div>
          <div class="actions">
            <button class="btn secondary" data-export-data>Export Data</button>
            <button class="btn ghost" data-clear-analytics>Clear Events</button>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderProfileField(key, label, options, value) {
  return `
    <label class="field-label" for="profile-${key}">${label}</label>
    <select class="select profile-select" id="profile-${key}" data-profile-field="${key}">
      ${options.map((option) => `<option value="${option}" ${option === value ? "selected" : ""}>${option}</option>`).join("")}
    </select>
  `;
}

function renderReminders() {
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  return `
    <section class="screen">
      <div class="topbar">
        <div>
          <p class="eyebrow">Reminder settings</p>
          <h2>Make tomorrow easier.</h2>
          <p class="subtle">Reminder preferences are saved locally in this version.</p>
        </div>
      </div>
      <div class="grid two">
        <div class="panel">
          <div class="workout-card">
            <div><h3>Workout reminder</h3><p class="subtle">${state.reminders.enabled ? "Enabled" : "Disabled"}</p></div>
            <button class="btn ${state.reminders.enabled ? "secondary" : ""}" data-toggle-reminder>${state.reminders.enabled ? "Turn Off" : "Turn On"}</button>
          </div>
          <div class="split-line"></div>
          <label class="subtle" for="reminder-time">Time</label>
          <input id="reminder-time" class="search" type="time" value="${state.reminders.time}" data-reminder-time>
          <div class="split-line"></div>
          <h3>Days</h3>
          <div class="choice-grid">
            ${days.map((day) => `<button class="choice ${state.reminders.days.includes(day) ? "selected" : ""}" data-reminder-day="${day}">${day}</button>`).join("")}
          </div>
        </div>
        <div class="panel safety">
          <h3>Gentle default</h3>
          <p class="subtle">The app treats reminders as a nudge, not a scolding. Missing a day never resets your progress screen to zero.</p>
        </div>
      </div>
    </section>
  `;
}

function personParts() {
  return `
    <div class="head"></div>
    <div class="torso"></div>
    <div class="arm left"></div>
    <div class="arm right"></div>
    <div class="leg left"></div>
    <div class="leg right"></div>
  `;
}

function bindShell() {
  document.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", () => {
      view = button.dataset.view;
      stopTimer();
      render();
    });
  });

  document.querySelectorAll("[data-start-workout]").forEach((button) => {
    button.addEventListener("click", () => startWorkout(button.dataset.startWorkout));
  });

  document.querySelectorAll("[data-onboarding-choice]").forEach((button) => {
    button.addEventListener("click", () => {
      state.profile = { ...(state.profile || {}), [button.dataset.onboardingChoice]: button.dataset.value };
      saveState();
      render();
    });
  });

  const next = $("[data-onboarding-next]");
  if (next) {
    next.addEventListener("click", () => {
      if (onboardingStep < 4) {
        onboardingStep += 1;
      } else {
        state.selectedPlanId = assignedPlan(state.profile);
        track("onboarding_completed", { profile: state.profile });
        track("plan_selected", { planId: state.selectedPlanId, source: "onboarding" });
        saveState();
        view = "home";
        showToast(`Plan selected: ${getPlan().name}`);
      }
      render();
    });
  }

  const back = $("[data-onboarding-back]");
  if (back) {
    back.addEventListener("click", () => {
      onboardingStep = Math.max(0, onboardingStep - 1);
      render();
    });
  }

  const reset = $("[data-reset-profile]");
  if (reset) {
    reset.addEventListener("click", () => {
      state.profile = null;
      state.selectedPlanId = null;
      onboardingStep = 0;
      view = "onboarding";
      saveState();
      render();
    });
  }

  const search = $("[data-library-search]");
  if (search) {
    search.addEventListener("input", (event) => {
      librarySearch = event.target.value;
      render();
      const input = $("[data-library-search]");
      input?.focus();
      input?.setSelectionRange(librarySearch.length, librarySearch.length);
    });
  }

  const filter = $("[data-library-filter]");
  if (filter) {
    filter.addEventListener("change", (event) => {
      libraryFilter = event.target.value;
      render();
    });
  }

  document.querySelectorAll("[data-open-exercise]").forEach((button) => {
    button.addEventListener("click", () => {
      selectedExerciseId = button.dataset.openExercise;
      track("exercise_detail_opened", { exerciseId: selectedExerciseId });
      saveState();
      render();
    });
  });

  $("[data-close-exercise]")?.addEventListener("click", () => {
    selectedExerciseId = null;
    render();
  });

  document.querySelectorAll("[data-profile-field]").forEach((select) => {
    select.addEventListener("change", (event) => {
      state.profile = { ...(state.profile || {}), [event.target.dataset.profileField]: event.target.value };
      track("profile_updated", { field: event.target.dataset.profileField });
      saveState();
      showToast("Profile updated");
      render();
    });
  });

  document.querySelectorAll("[data-plan-select]").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedPlanId = button.dataset.planSelect;
      track("plan_selected", { planId: state.selectedPlanId, source: "profile" });
      saveState();
      showToast(`Plan selected: ${getPlan().name}`);
      render();
    });
  });

  $("[data-recommend-plan]")?.addEventListener("click", () => {
    state.selectedPlanId = assignedPlan(state.profile || {});
    track("plan_selected", { planId: state.selectedPlanId, source: "recommendation" });
    saveState();
    showToast(`Recommended plan: ${getPlan().name}`);
    render();
  });

  $("[data-export-data]")?.addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `whey-to-go-${todayKey()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    track("data_exported");
    saveState();
    showToast("Data export created");
  });

  $("[data-clear-analytics]")?.addEventListener("click", () => {
    state.analytics = [];
    saveState();
    showToast("Analytics cleared");
    render();
  });

  const toggleReminder = $("[data-toggle-reminder]");
  if (toggleReminder) {
    toggleReminder.addEventListener("click", () => {
      state.reminders.enabled = !state.reminders.enabled;
      track(state.reminders.enabled ? "reminder_enabled" : "reminder_disabled");
      saveState();
      showToast(state.reminders.enabled ? "Reminder enabled" : "Reminder disabled");
      render();
    });
  }

  const reminderTime = $("[data-reminder-time]");
  if (reminderTime) {
    reminderTime.addEventListener("change", (event) => {
      state.reminders.time = event.target.value;
      track("reminder_time_updated", { time: state.reminders.time });
      saveState();
      showToast("Reminder time saved");
    });
  }

  document.querySelectorAll("[data-reminder-day]").forEach((button) => {
    button.addEventListener("click", () => {
      const day = button.dataset.reminderDay;
      const days = new Set(state.reminders.days);
      if (days.has(day)) days.delete(day);
      else days.add(day);
      state.reminders.days = [...days];
      track("reminder_days_updated", { days: state.reminders.days });
      saveState();
      render();
    });
  });
}

function bindPlayer() {
  const exercise = workoutExercises(activeWorkout)[activeExerciseIndex];
  $("[data-toggle-timer]")?.addEventListener("click", () => {
    timer.running ? pauseTimer() : startTimer();
  });
  $("[data-complete-exercise]")?.addEventListener("click", () => {
    timer.mode === "rest" ? nextExercise() : completeExercise(exercise.id, false);
  });
  $("[data-skip-exercise]")?.addEventListener("click", () => completeExercise(exercise.id, true));
  $("[data-exit-player]")?.addEventListener("click", () => {
    stopTimer();
    view = "today";
    render();
  });
  document.querySelectorAll("[data-rate]").forEach((button) => {
    button.addEventListener("click", () => {
      state.difficultyByExercise[button.dataset.rate] = button.dataset.value;
      track(button.dataset.value === "too_hard" ? "difficulty_marked_hard" : button.dataset.value === "too_easy" ? "difficulty_marked_easy" : "difficulty_marked_just_right", { exerciseId: button.dataset.rate });
      saveState();
      showToast("Difficulty saved for next time");
    });
  });
  $("[data-modify-exercise]")?.addEventListener("click", () => {
    state.difficultyByExercise[exercise.id] = "too_hard";
    track("difficulty_marked_hard", { exerciseId: exercise.id, source: "modify" });
    saveState();
    showToast(`Try the easier version: ${exercise.easier}`);
  });
  $("[data-hard-version]")?.addEventListener("click", () => {
    state.difficultyByExercise[exercise.id] = "too_easy";
    track("difficulty_marked_easy", { exerciseId: exercise.id, source: "harder_version" });
    saveState();
    showToast(`Saved. Next time: ${exercise.harder}`);
  });
}

function startWorkout(workoutId) {
  activeWorkout = adaptWorkout(getWorkout(workoutId));
  activeExerciseIndex = 0;
  workoutLog = [];
  const first = workoutExercises(activeWorkout)[0];
  timer = { running: false, mode: "exercise", remaining: first.seconds, interval: null };
  track(workoutId === "lowEnergy" ? "low_energy_mode_started" : "workout_started", { workoutId });
  saveState();
  view = "player";
  render();
}

function startTimer() {
  timer.running = true;
  clearInterval(timer.interval);
  timer.interval = setInterval(() => {
    timer.remaining -= 1;
    if (timer.remaining <= 0) {
      clearInterval(timer.interval);
      timer.running = false;
      const exercise = workoutExercises(activeWorkout)[activeExerciseIndex];
      if (timer.mode === "exercise") completeExercise(exercise.id, false);
      else nextExercise();
      return;
    }
    render();
  }, 1000);
  render();
}

function pauseTimer() {
  timer.running = false;
  clearInterval(timer.interval);
  render();
}

function stopTimer() {
  timer.running = false;
  clearInterval(timer.interval);
}

function completeExercise(exerciseId, skipped) {
  const exercise = getExercise(exerciseId);
  if (!workoutLog.some((item) => item.exerciseId === exerciseId)) {
    workoutLog.push({
      exerciseId,
      skipped,
      setsCompleted: skipped ? 0 : 1,
      repsCompleted: skipped ? 0 : exercise.target,
      durationSeconds: skipped ? 0 : exercise.seconds,
      difficultyRating: state.difficultyByExercise[exerciseId] || "just_right",
      completedAt: new Date().toISOString()
    });
    track(skipped ? "exercise_skipped" : "exercise_completed", { exerciseId });
  }
  stopTimer();
  if (skipped) {
    nextExercise();
  } else {
    timer.mode = "rest";
    timer.remaining = exercise.rest;
    render();
  }
}

function nextExercise() {
  stopTimer();
  const exercises = workoutExercises(activeWorkout);
  if (activeExerciseIndex >= exercises.length - 1) {
    finishWorkout();
    return;
  }
  activeExerciseIndex += 1;
  timer.mode = "exercise";
  timer.remaining = exercises[activeExerciseIndex].seconds;
  render();
}

function finishWorkout() {
  const exercises = workoutExercises(activeWorkout);
  const completedCount = workoutLog.filter((item) => !item.skipped).length;
  const skippedCount = workoutLog.filter((item) => item.skipped).length;
  state.sessions.push({
    id: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    workoutId: activeWorkout.id,
    name: activeWorkout.name,
    date: todayKey(),
    completedAt: new Date().toISOString(),
    completed: true,
    minutes: activeWorkout.duration,
    completedCount,
    skippedCount,
    exerciseIds: exercises.map((exercise) => exercise.id),
    completions: workoutLog,
    rating: averageRating(workoutLog)
  });
  track("workout_completed", {
    workoutId: activeWorkout.adaptedFromId || activeWorkout.id,
    completedCount,
    skippedCount,
    minutes: activeWorkout.duration
  });
  saveState();
  activeWorkout = null;
  activeExerciseIndex = 0;
  workoutLog = [];
  view = "summary";
  render();
}

function averageRating(log) {
  if (log.some((item) => item.difficultyRating === "too_hard")) return "too hard";
  if (log.some((item) => item.difficultyRating === "too_easy")) return "too easy";
  return "just right";
}

function showToast(message) {
  clearTimeout(toastTimer);
  document.querySelector(".toast")?.remove();
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  document.body.appendChild(toast);
  toastTimer = setTimeout(() => toast.remove(), 2600);
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

if ("serviceWorker" in navigator) {
  let refreshing = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (refreshing) return;
    refreshing = true;
    window.location.reload();
  });

  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js", { updateViaCache: "none" })
      .then((registration) => registration.update())
      .catch(() => {});
  });
}

render();
