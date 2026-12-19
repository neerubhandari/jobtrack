This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## E2E tests

E2E tests run against a local Supabase and need Docker. They never use the values in `.env.local`.

```bash
npx playwright install chromium   # first time only
npx supabase start
DIRECT_URL="postgresql://postgres:postgres@127.0.0.1:54322/postgres" npx prisma migrate deploy
npm run test:e2e
```

Keep the `DIRECT_URL=` prefix, or Prisma migrates the database named in `.env.local`.

## Demo mode

"View Demo" gives each visitor a temporary anonymous account with sample data.

- Turn on anonymous sign-ins in Supabase (Authentication settings).
- Set `SUPABASE_SECRET_KEY` and `CRON_SECRET` on Vercel. `vercel.json` runs the cleanup daily, removing demo accounts older than a day.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
