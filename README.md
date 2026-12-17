# ToolNest

ToolNest is a responsive Next.js App Router + Tailwind CSS v4 collection of free browser-based utilities.

## Local setup

1. Install Node.js 20.9+ (Node 22 recommended).
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and configure the required values for local development.
4. Run `npm run dev` and visit http://localhost:3000.
5. Run `npm run build` to validate a production build.

## Production deployment

The production project is connected to the `main` branch on Vercel. Production requires the database and authentication environment variables configured in the Vercel Production environment, including `DATABASE_URL`, `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`, and `ADMIN_EMAIL`. Keep secret values in Vercel environment settings; never commit them to this repository.

The production database is hosted on Neon. After changing Production environment variables, trigger a fresh Production deployment so the new build receives the updated configuration.

## Before public launch

Test each tool with real-world inputs and large files; verify authentication and admin access; review security, accessibility, privacy, and browser support; connect Search Console; and verify `/robots.txt` and `/sitemap.xml`. Tool results may vary by browser capabilities and external website restrictions.
