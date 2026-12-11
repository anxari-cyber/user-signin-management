CREATE TYPE "user_role" AS ENUM ('ADMIN', 'TEACHER', 'ACCOUNTANT', 'STUDENT');
CREATE TYPE "staff_status" AS ENUM ('ACTIVE', 'INACTIVE');

CREATE TABLE IF NOT EXISTS "users" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL UNIQUE,
  "password_hash" TEXT NOT NULL,
  "role" "user_role" NOT NULL,
  "phone" TEXT,
  "is_active" BOOLEAN NOT NULL DEFAULT TRUE,
  "last_login_at" TIMESTAMPTZ,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "staff" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" UUID NOT NULL UNIQUE REFERENCES "users"("id") ON DELETE CASCADE,
  "employee_no" TEXT NOT NULL UNIQUE,
  "designation" TEXT NOT NULL,
  "subjects" TEXT,
  "cnic" TEXT,
  "address" TEXT,
  "joining_date" DATE,
  "photo_url" TEXT,
  "status" "staff_status" NOT NULL DEFAULT 'ACTIVE',
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS "users_role_active_idx" ON "users" ("role", "is_active");
CREATE INDEX IF NOT EXISTS "staff_status_idx" ON "staff" ("status");
