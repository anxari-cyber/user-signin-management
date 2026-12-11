# Agent notes

## Stack
- Next.js 14 App Router, React, TypeScript, Tailwind CSS.
- PostgreSQL via Prisma; bcryptjs, JWT cookies, and Zod validation.
- lucide-react for interface icons.

## Conventions
- `app/` holds routes, route handlers, and protected layouts.
- `modules/core/` holds shared auth, database, navigation, and UI helpers.
- Prisma schema and seed script live under `prisma/`.
- Use snake_case database tables/columns; Prisma fields map explicitly to them.
- Keep credentials server-side and return safe user projections only.
- Prefer small focused components; use Tailwind utility classes for styling.

## Run
- Install: `npm install`
- Development: `npm run dev`
- Build: `npm run build`
- Seed: `npm run db:seed`
- Prisma generation: `npx prisma generate`

## Decisions
- Phase 1 includes authentication, access boundaries, seed accounts, and a minimal shell only.
- The existing database schema is managed by workspace migrations; do not create tables at app startup.
- Session is an 8-hour JWT in an httpOnly, sameSite=lax cookie; roles are re-read from the database for page sessions.
- Later phases add full role dashboards and admin user/staff management.
