# JobTrack

Track job applications from "saved" to "offer" on a drag and drop board.

![JobTrack dashboard with stats and a Kanban board](docs/screenshots/dashboard.png)

## Features

- **Kanban board:** drag cards between Saved, Applied, Interview, Offer and Rejected. It also works by touch, keyboard and arrow buttons.
- **Application details:** company, job title, location, job type, salary, job link, applied date, contact person, notes and a resume (PDF or Word, up to 2 MB).
- **Overview:** totals, this week's applications, interviews, offers and response rate.
- **Search and filter** by company, job title or status.
- **One-click demo:** each visitor gets a temporary account with sample data.
- **Accounts:** email and password sign-up.

![JobTrack homepage](docs/screenshots/home.png)

## Stack

- Next.js App Router, React and TypeScript (strict)
- Tailwind CSS and shadcn/ui
- Supabase Auth and Postgres, accessed through Prisma
- zod validation and dnd-kit for drag and drop
- Vitest, Playwright and GitHub Actions; deploys to Vercel

## Design decisions

- **Data is scoped on the server.** Every query on user data is limited to the signed-in user, whose id comes from the Supabase session and never from the browser.
- **The Data API is closed.** Row-level security is on with no policies, so tables are reachable only through the app.
- **Moves feel instant.** A dragged card moves at once and goes back if saving fails.
- **Demo visitors are isolated.** Each signs in anonymously, cannot upload files, and is deleted after about a day by a daily job.
- **Resumes live in Postgres**, in their own table so lists never load them. This avoids a second service; object storage would suit larger volumes.
- **Tests cannot touch hosted data.** E2E runs stop unless the database and Supabase URLs are local.

## Run it locally

You need Node 24 and a Supabase project.

1. `npm install`
2. `cp .env.example .env.local`, then fill in the values.
3. `npx prisma migrate deploy` creates the tables in that database.
4. In Supabase under Authentication:
   - Turn on anonymous sign-ins, which the demo uses.
   - Add `http://localhost:3000/auth/confirm` to the redirect URLs.
5. `npm run dev` and open http://localhost:3000.

## Tests

```bash
npm run lint
npm run typecheck
npm test
```

E2E tests run against a local Supabase and need Docker. They never use the values in `.env.local`.

```bash
npx playwright install chromium   # first time only
npx supabase start
DIRECT_URL="postgresql://postgres:postgres@127.0.0.1:54322/postgres" npx prisma migrate deploy
npm run test:e2e
```

Keep the `DIRECT_URL=` prefix, or Prisma migrates the database named in `.env.local`.

CI runs all of these on every pull request and on pushes to `main`.

## Deploy

1. Import the repository into Vercel.
2. Add these Production variables: `DATABASE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` and `CRON_SECRET` (at least 16 characters). The last two are used by the demo cleanup job in `vercel.json`.
3. In Supabase, set the Site URL to your Vercel address and add its `/auth/confirm` as a redirect URL.
4. Run `npx prisma migrate deploy` before deploying code that changes the database.

## Not yet built

- Password reset
- CAPTCHA on the demo
- Error monitoring
- AI job description parsing and paid plans
