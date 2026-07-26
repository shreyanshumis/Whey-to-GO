# WTG Home Fitness Project Spec

## Product

WTG Home Fitness is a beginner-first home-workout website. The user should always understand what workout to do today, how to do it safely, and how to continue after missing days.

## Target User

A beginner exercising at home with little or no equipment, usually with 10-30 minutes available.

## MVP Scope

- Email/password authentication
- Beginner onboarding
- Three structured home-workout programs
- Guided workout player
- Local exercise illustrations
- Static fallback for every movement guide
- Rest timer, workout timer, exercise completion tracking
- Easier and harder exercise alternatives
- Low-energy workout mode
- Exercise library
- Progress dashboard
- Streaks and weekly completion progress
- Email reminders later
- Privacy, account deletion, and data export later

## Out of Scope

- Nutrition tracking
- Barcode scanner
- Social feed
- Live trainers
- Trainer chatbots
- Payments
- GPS tracking
- Wearables
- Leaderboards
- Medical diagnosis or injury guidance

## Development Standards

- TypeScript should stay strict, with explicit types for public interfaces.
- Secrets belong only in server-side environments.
- Inputs should be validated with Zod when forms and APIs accept user data.
- UI should use accessible semantic HTML.
- Motion should respect `prefers-reduced-motion`.
- Exercise media should use local illustrations and local brand assets.
- Supabase-backed screens should show clear setup, loading, empty, and error states.
- CI should run lint, typecheck, tests, and production builds before release.

## Architecture Direction

WTG Home Fitness uses a clean modular-monolith Next.js App Router architecture. UI, domain constants, types, and utilities live in this repository. Future Supabase Auth, PostgreSQL access, Route Handlers, Sentry, and PostHog integrations should be added inside this monolith rather than through a separate service.
