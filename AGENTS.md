# Agent notes

## Stack
- Next.js 14 App Router, React 18, TypeScript, Tailwind CSS.
- PostgreSQL via Prisma; bcryptjs, JWT httpOnly cookie sessions, Zod validation.
- lucide-react for interface icons.

## Conventions
- `app/` holds pages, route handlers, layouts, and metadata.
- `modules/core/` contains auth, Prisma client, shell, and role-filtered navigation.
- `modules/courses/` contains course/batch validation, schedule services, and UI.
- Prisma properties map to plural snake_case table and column names.
- Enforce roles on page and API boundaries; never return password hashes.
- Keep UI responsive; async lists should expose loading, empty, and error states.
- Keep credentials in Secrets/environment variables, never in committed `.env` files.

## Run
- Install: `npm install`
- Development: `npm run dev` (predev idempotently seeds demo data)
- Seed: `npm run db:seed`
- Prisma generation: `npx prisma generate`
- Production build: `npm run build`

## Decisions
- Sessions are eight-hour signed JWTs in an httpOnly, sameSite=lax cookie; roles are read from the database.
- Login throttling uses an in-memory counter by email and client IP; process restarts clear counters.
- Workspace schema history is under `db/migrations/`; startup never creates tables.
- Teachers' queries and dashboard totals filter to their linked staff profile.
- Dashboard reporting is role scoped: admin institute-wide, teacher assigned-only, accountant catalog, student active courses.
- Batch status derives from dates unless explicitly cancelled; schedule conflicts compare intersecting date windows, days, and times.
- Demo seed uses upserts so rerunning it does not add duplicate records.
- Confirm destructive course actions in the UI; deletion remains blocked while batches reference the course.
