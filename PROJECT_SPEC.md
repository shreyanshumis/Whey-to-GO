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
- Animated SVG stick-figure exercise demonstrations
- Static SVG fallback for every animation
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
- AI trainer chat
- Payments
- GPS tracking
- Wearables
- Leaderboards
- Medical diagnosis or injury guidance

## Engineering Rules

- Never use any or @ts-ignore.
- Never expose secrets in browser code.
- Validate all input with Zod once forms and APIs exist.
- Use accessible semantic HTML.
- Respect prefers-reduced-motion.
- Do not use external exercise GIFs or random third-party images.
- Use local SVG illustrations and local brand assets only.
- Do not silently use mock production data after Supabase is connected.
- If environment variables are unavailable, show an explicit setup message rather than crashing.
- Run lint, typecheck, and build before reporting completion.
- Report files changed and any commands that failed honestly.

## Architecture Direction

WTG Home Fitness uses a clean modular-monolith Next.js App Router architecture. UI, domain constants, types, and utilities live in this repository. Future Supabase Auth, PostgreSQL access, Route Handlers, Sentry, and PostHog integrations should be added inside this monolith rather than through a separate service.
