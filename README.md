# Northstar Institute — course and batch management

A responsive course and batch management portal built with Next.js 14 App Router, TypeScript, PostgreSQL, Prisma, Tailwind CSS, bcrypt password hashing, signed httpOnly JWT sessions, and Zod. Server-side role checks protect every page and API route. Teachers only receive batches assigned to their linked staff profile.

## Setup

1. Add `DATABASE_URL` and `SESSION_SECRET` in the workspace Secrets panel. `SESSION_SECRET` must be at least 32 characters. `.env.example` lists both values; for local development, provide them as environment variables or in a private, ignored `.env` file. Never commit secrets.
2. Install packages and generate Prisma Client:
   ```sh
   npm install
   npx prisma generate
   ```
3. Use the workspace database, whose schema migrations have already been applied. For a separate empty PostgreSQL database, apply the checked-in SQL migrations in order with Prisma:
   ```sh
   npx prisma db execute --file db/migrations/20261211135518_create_course_batch_management.sql --schema prisma/schema.prisma
   npx prisma db execute --file db/migrations/20261211140055_add_sequential_catalog_codes.sql --schema prisma/schema.prisma
   ```
   App startup does not create or alter tables. The SQL migration history is kept under `db/migrations/`; Prisma models and field mappings are in `prisma/schema.prisma`.
4. Start the development app:
   ```sh
   npm run dev
   ```
   The `predev` hook runs the idempotent demo seed automatically. To seed or refresh missing demo data manually, run `npm run db:seed`. Production builds use `npm run build`; run a built app with `npm start` after setting the same environment variables and ensuring the database is migrated and seeded.

## Demo logins

| Role | Email | Password |
| --- | --- | --- |
| Administrator | `admin@institute.com` | `Admin@123` |
| QA Administrator | `qa-58b1f09c@example.test` | `Qa-58b1f09c-pass1` |
| Teacher | `ayesha@institute.com` | `Teacher@123` |
| Teacher | `bilal@institute.com` | `Teacher@123` |
| Accountant | `sana@institute.com` | `Accountant@123` |
| Student | `hassan@institute.com` | `Student@123` |

These accounts are for development and preview only. Change the demo passwords before deploying to a real institute.

## Role access

- **ADMIN:** manage courses and batches, assign teachers, and see institute-wide dashboard reporting including batches per teacher.
- **TEACHER:** read-only batches assigned to their own staff profile and their schedule dashboard totals.
- **ACCOUNTANT:** read-only course catalog, details, and fees.
- **STUDENT:** read-only active course catalog and details; batch scheduling data is not available to this role.

The dashboard limits its information by role: students only see the active catalog count, accountants see the catalog count, teachers see only courses connected to their own batches and their own schedule counts, and administrators see institute-wide counts and teacher breakdowns.

## API reference

All inputs are validated with Zod. Protected endpoints require the httpOnly session cookie; safe user responses never include password hashes. List routes accept `page` and `pageSize` (maximum 100).

| Method | Route | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/api/auth/login` | Public | Validate credentials and set the session cookie |
| POST | `/api/auth/logout` | Public | Clear the session cookie |
| GET | `/api/auth/me` | Signed in | Return the current safe user projection |
| GET | `/api/courses` | Admin, accountant, student | Search, filter, and paginate; students only see active courses |
| POST | `/api/courses` | Admin | Create a course |
| GET | `/api/courses/:id` | Admin, accountant, student | Course detail and batches; students only see active courses |
| PATCH | `/api/courses/:id` | Admin | Edit or activate/deactivate a course |
| DELETE | `/api/courses/:id` | Admin | Delete only when no batches reference the course |
| GET | `/api/batches` | Admin, teacher | Filter and paginate; teachers are always restricted to their own assignments |
| POST | `/api/batches` | Admin | Create a batch with schedule and teacher-conflict validation |
| GET | `/api/batches/:id` | Admin; assigned teacher | Read batch details |
| PATCH | `/api/batches/:id` | Admin | Update a batch and its schedule/assignment |
| GET | `/api/batches/mine` | Teacher | List only the signed-in teacher's batches |
| GET | `/api/teachers` | Admin | List active teachers for batch assignment forms |

Course list filters: `search`, `category`, `level`, and `status` (admin status filter). Batch list filters: `courseId`, `teacherId` (admin only), `status`, and `mode`. Schedule validation rejects invalid date/time ranges, capacity below one, inactive courses or teachers, and overlapping recurring assignments for the same teacher. Batch status is derived from dates unless it is cancelled.

## Project structure

- `app/`: pages, layouts, metadata, and App Router API handlers
- `modules/core/`: Prisma client, authentication, responsive portal shell, and role-filtered navigation
- `modules/courses/`: course/batch validation, schedule rules, and management UI
- `prisma/schema.prisma`, `prisma/seed.ts`: database model and idempotent demo seed
- `db/migrations/`: SQL migrations applied to the workspace database

Useful commands: `npm run dev`, `npm run db:seed`, `npx prisma generate`, and `npm run build`.
