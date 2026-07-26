# WTG Home Fitness

Production-quality responsive website for a beginner-first home-workout product.

## Stack

- Next.js App Router
- TypeScript strict mode
- Tailwind CSS
- ESLint
- Supabase Auth and PostgreSQL scaffolding
- Route Handlers and Server Actions for server-only flows
- Vercel-ready deployment configuration
- Optional Sentry and PostHog integrations
- Resend reminder scaffolding through Supabase Edge Functions

## Getting Started

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Scripts

```bash
npm run dev
npm run lint
npm run typecheck
npm run test
npm run build
```

## Notes

See `PROJECT_SPEC.md` for product direction and development standards.

Deployment setup is documented in:

- `SUPABASE_SETUP.md`
- `REMINDERS_SETUP.md`
- `DEPLOYMENT.md`
- `docs/qa-checklist.md`

Keep production secrets out of git. Copy `.env.example` to `.env.local` for local development and use Vercel environment variables for preview and production.
