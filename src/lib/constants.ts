import type { HowItWorksStep, MarketingCard, PlanPreview, ProgressMetric } from "@/types";

export const SITE_NAME = "WTG Home Fitness";

export const BRAND_LOGO_PATH = "/brand/wtg-logo.png";

export const BENEFITS: MarketingCard[] = [
  {
    title: "Know exactly what to do",
    description: "Open the app and see one clear workout for today."
  },
  {
    title: "Exercise at your pace",
    description: "Use easier options, rest timers, and low-impact movement."
  },
  {
    title: "Build a habit, not pressure",
    description: "Track small wins without weight goals or leaderboards."
  }
];

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    step: "01",
    title: "Choose your goal",
    description: "Tell WTG whether you want consistency, strength, energy, or fat-loss support."
  },
  {
    step: "02",
    title: "Follow today's workout",
    description: "Move through short guided exercises with rest and safer alternatives."
  },
  {
    step: "03",
    title: "Track small wins",
    description: "See streaks, weekly completion, and minutes moved."
  }
];

export const PLAN_PREVIEWS: PlanPreview[] = [
  {
    title: "Start Moving: 21 Days",
    meta: "Starter plan",
    description: "A gentle beginner plan for building consistency."
  },
  {
    title: "No-Jump Cardio",
    meta: "Low impact",
    description: "Apartment-friendly movement without burpees or jumping."
  },
  {
    title: "Mobility Reset",
    meta: "7-12 min",
    description: "Simple stretching and movement for stiff or low-energy days."
  }
];

export const PROGRESS_METRICS: ProgressMetric[] = [
  { value: "18 min", label: "typical session" },
  { value: "3", label: "starter plans" },
  { value: "7 min", label: "low-energy option" }
];
