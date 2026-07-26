export const productEvents = [
  "sign_up_completed",
  "onboarding_completed",
  "plan_selected",
  "workout_started",
  "workout_resumed",
  "exercise_completed",
  "exercise_skipped",
  "exercise_replaced",
  "workout_abandoned",
  "workout_completed",
  "low_energy_mode_started",
  "reminder_enabled",
  "reminder_disabled",
  "progress_viewed"
] as const;

export type ProductEventName = (typeof productEvents)[number];

export type ProductEventProperties = {
  source?: "dashboard" | "settings" | "workout_player";
  status?: "enabled" | "disabled";
  workoutKind?: "low_energy" | "program";
};

const allowedEvents = new Set<string>(productEvents);

export function isProductEventName(eventName: string): eventName is ProductEventName {
  return allowedEvents.has(eventName);
}

export function sanitizeProductEventProperties(properties: ProductEventProperties = {}): ProductEventProperties {
  return {
    source: properties.source,
    status: properties.status,
    workoutKind: properties.workoutKind
  };
}
