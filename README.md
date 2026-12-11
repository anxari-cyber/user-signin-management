# Institute user management — Phase 1

A Next.js App Router foundation for institute authentication and role-based access. This phase includes users/staff Prisma models, demo accounts, login/logout/session lookup, password changes, a protected responsive shell, and role-filtered navigation. Admin user/staff management and role-specific profile dashboards are planned for later phases.

## Setup

1. Set `DATABASE_URL` and `SESSION_SECRET` in the workspace Secrets panel. `SESSION_SECRET` must be a random value at least 32 characters long. `.env.example` lists both variables.
2. Install dependencies and generate Prisma's client:
   ```sh
   npm install
   npx prisma generate
   ```
3. Apply the checked-in foundation SQL to the configured database:
   ```sh
   npm run db:migrate
   ```
   This runs `db/migrations/20261211124028_foundation_users_staff.sql` against the existing `DATABASE_URL` using Prisma. The migration creates the users and staff tables and their role/status enum types.
4. Seed demo accounts:
   ```sh
   npm run db:seed
   ```
   Seeded email addresses are normalized to lowercase. Rerunning the seed resets the demo admin password to the documented value and reactivates that demo admin.
5. Start the app:
   ```sh
   npm run dev
   ```
   Development and production startup ensure the demo admin exists and has the documented password. Startup requires the schema migration to have been applied first.

For local use outside the workspace, provide the same environment variables in your shell or local environment file. Never commit secrets.

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@institute.com` | `Admin@123` |
| QA Admin | `qa-97b8939b@example.test` | `Qa-97b8939b-pass1` |
| Teacher | `ayesha@institute.com` | `Teacher@123` |
| Teacher | `bilal@institute.com` | `Teacher@123` |
| Accountant | `sana@institute.com` | `Accountant@123` |
| Student | `hassan@institute.com` | `Student@123` |

Change demo passwords before using these accounts outside a development environment.

## API routes

| Method | Route | Access |
| --- | --- | --- |
| POST | `/api/auth/login` | Public; validates credentials and sets an httpOnly JWT cookie |
| POST | `/api/auth/logout` | Clears the session cookie |
| GET | `/api/auth/me` | Authenticated user lookup |
| POST | `/api/auth/change-password` | Any authenticated role |

The public setup document is available at `/README.md`. Reusable server helpers are in `modules/core/auth.ts`: `getCurrentUser()` and `requireRole([...])`. Sidebar links are configured in `modules/core/navigation.ts`. Login and password-change inputs are validated with Zod.
