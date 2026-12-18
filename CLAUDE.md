# JobTrack

Job application tracker SaaS. Users sign up, track job applications (company, role, status, notes),
use AI to parse job descriptions, and pay for a Pro plan via Stripe.

## Stack (do not swap or add major libraries without asking)

- Language: TypeScript, `strict: true`
- Framework: Next.js App Router, `src/` directory, `@/*` import alias
- UI: Tailwind CSS + shadcn/ui (use existing shadcn components before writing custom ones)
- Database: Supabase Postgres via Prisma
- Auth: Supabase Auth with `@supabase/ssr`
- AI: OpenAI API (`openai` package), server-side only
- Payments: Stripe (subscriptions via Checkout + webhooks)
- Validation: zod
- Testing: Vitest (unit) + Playwright (e2e)
- API docs: OpenAPI via `@asteasolutions/zod-to-openapi`, Swagger UI at `/docs`
- Monitoring: Sentry
- CI: GitHub Actions | Deploy: Vercel

## Commands

- Dev server: `npm run dev`
- Lint: `npm run lint`
- Typecheck: `npm run typecheck` (`tsc --noEmit`)
- Unit tests: `npm test` (`vitest run`)
- E2E tests: `npm run test:e2e` (`playwright test`)
- New migration: `npx prisma migrate dev --name <name>`
- Regenerate client: `npx prisma generate`

## Project structure

```
src/
  app/
    (marketing)/        landing, pricing
    (auth)/             login, signup
    dashboard/          protected app pages
    api/                route handlers (public API, webhooks, openapi)
    docs/               Swagger UI
  components/ui/        shadcn components
  lib/
    db.ts               Prisma client singleton
    supabase/           client.ts (browser), server.ts (server)
    ai.ts               OpenAI calls
    stripe.ts           Stripe client
    validators/         zod schemas (shared by actions, routes, OpenAPI)
  env.ts                zod-validated environment variables
prisma/schema.prisma
tests/                  Vitest
e2e/                    Playwright
```

## Architecture rules

- Server actions for mutations from our own UI. Route handlers in `src/app/api` for public API,
  webhooks, and anything documented in OpenAPI.
- Validate every input (forms, actions, route bodies, AI output) with zod schemas from `lib/validators`.
- Every database query on user data must filter by the logged-in user's id. Get the user from
  the Supabase server client, never from client-supplied input.
- `User.id` equals the Supabase `auth.users` id (UUID).
- Prisma: app uses pooled `DATABASE_URL`; migrations use `DIRECT_URL`.
- Stripe webhook: read raw body with `await req.text()`, verify signature, handle
  `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`.
- OpenAI, Stripe secret, and Supabase service-role key are server-only. Never import them into
  client components. Only `NEXT_PUBLIC_*` variables may reach the browser.
- Prefer React Server Components; add `"use client"` only when needed.
- Always use shadcn components for buttons (`@/components/ui/button`); no raw `<button>` elements.

## Security

- Never read, print, or modify `.env.local`. Use `.env.example` for documenting keys.
- Never hardcode secrets or commit them.
- Ask before running destructive commands (dropping tables, `prisma migrate reset`, force push).

## Workflow

- Plan before large changes; work on one feature at a time.
- After every change, run lint, typecheck, and tests, and fix failures before saying you're done.
- Add or update tests for new logic.
- Small, focused commits with clear messages; one feature per branch.
