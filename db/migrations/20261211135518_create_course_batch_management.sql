CREATE TYPE user_role AS ENUM ('ADMIN', 'TEACHER', 'ACCOUNTANT', 'STUDENT');
CREATE TYPE staff_status AS ENUM ('ACTIVE', 'INACTIVE');
CREATE TYPE course_level AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED');
CREATE TYPE duration_unit AS ENUM ('WEEKS', 'MONTHS');
CREATE TYPE course_status AS ENUM ('ACTIVE', 'INACTIVE');
CREATE TYPE batch_mode AS ENUM ('ONSITE', 'ONLINE', 'HYBRID');
CREATE TYPE batch_status AS ENUM ('UPCOMING', 'RUNNING', 'COMPLETED', 'CANCELLED');

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role user_role NOT NULL,
  phone TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX users_role_active_idx ON users(role, is_active);

CREATE TABLE staff (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  employee_no TEXT NOT NULL UNIQUE,
  designation TEXT NOT NULL,
  subjects TEXT,
  cnic TEXT,
  address TEXT,
  joining_date DATE,
  photo_url TEXT,
  status staff_status NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX staff_status_idx ON staff(status);

CREATE TABLE courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL,
  level course_level NOT NULL,
  duration_value INTEGER NOT NULL CHECK (duration_value > 0),
  duration_unit duration_unit NOT NULL,
  fee DECIMAL(10,2) NOT NULL CHECK (fee >= 0),
  thumbnail_url TEXT,
  status course_status NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX courses_catalog_idx ON courses(status, category, level);

CREATE TABLE batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  teacher_id UUID REFERENCES staff(id) ON DELETE SET NULL,
  days TEXT[] NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  room TEXT NOT NULL DEFAULT '',
  capacity INTEGER NOT NULL CHECK (capacity >= 1),
  mode batch_mode NOT NULL,
  status batch_status NOT NULL DEFAULT 'UPCOMING',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (end_date > start_date),
  CHECK (end_time > start_time)
);
CREATE INDEX batches_course_idx ON batches(course_id);
CREATE INDEX batches_teacher_idx ON batches(teacher_id);
CREATE INDEX batches_status_idx ON batches(status);
