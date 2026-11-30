-- ============================================================================
-- Jupiter Classes — Complete Database Schema
-- Tuition Institute Management App — Padra, Vadodara, Gujarat, India
-- Standards: 5th to 10th | Boards: GSEB & English Medium
-- ============================================================================
-- Run inside a Supabase project (PostgreSQL 15+).
-- This migration is idempotent where possible (IF NOT EXISTS).
-- ============================================================================

-- ════════════════════════════════════════════════════════════════════════════
-- 0. EXTENSIONS
-- ════════════════════════════════════════════════════════════════════════════
CREATE EXTENSION IF NOT EXISTS "pgcrypto";   -- gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS "moddatetime"; -- auto-update updated_at

-- ════════════════════════════════════════════════════════════════════════════
-- 1. CUSTOM ENUM TYPES
-- ════════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
  CREATE TYPE app_role       AS ENUM ('admin', 'teacher', 'parent_student');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE board_type     AS ENUM ('GSEB', 'English Medium');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE standard_type  AS ENUM ('5', '6', '7', '8', '9', '10');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE attendance_status AS ENUM ('present', 'absent', 'late', 'excused');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE fee_plan_type  AS ENUM ('monthly', 'quarterly', 'yearly');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE payment_status AS ENUM ('paid', 'partial', 'overdue', 'upcoming');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE payment_mode   AS ENUM ('cash', 'upi', 'bank_transfer', 'cheque', 'online');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ════════════════════════════════════════════════════════════════════════════
-- 2. TABLES
-- ════════════════════════════════════════════════════════════════════════════

-- ────────────────────────────────────────────────────────────────────────────
-- 2.1  Institute Settings (singleton row)
-- ────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS institute_settings (
  id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name                     TEXT NOT NULL DEFAULT 'Jupiter Classes',
  address                  TEXT DEFAULT 'Padra, Vadodara, Gujarat',
  phone                    TEXT,
  email                    TEXT,
  current_academic_year    TEXT NOT NULL DEFAULT '2026-27',
  allow_teachers_fee_view  BOOLEAN NOT NULL DEFAULT FALSE,
  created_at               TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at               TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ────────────────────────────────────────────────────────────────────────────
-- 2.2  Academic Sessions
-- ────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS academic_sessions (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  label         TEXT NOT NULL UNIQUE,          -- e.g. '2026-27'
  start_date    DATE NOT NULL,
  end_date      DATE NOT NULL,
  is_current    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ────────────────────────────────────────────────────────────────────────────
-- 2.3  Profiles  (linked 1-to-1 with auth.users)
-- ────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS profiles (
  id              UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role            app_role NOT NULL DEFAULT 'parent_student',
  full_name       TEXT NOT NULL,
  phone           TEXT,
  email           TEXT,
  avatar_url      TEXT,
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);

-- ────────────────────────────────────────────────────────────────────────────
-- 2.4  Students
-- ────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS students (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
  full_name         TEXT NOT NULL,
  standard          standard_type NOT NULL,
  board             board_type NOT NULL DEFAULT 'GSEB',
  school_name       TEXT,
  date_of_birth     DATE,
  gender            TEXT CHECK (gender IN ('male','female','other')),
  phone             TEXT,                       -- parent / guardian phone
  address           TEXT,
  photo_url         TEXT,
  is_active         BOOLEAN NOT NULL DEFAULT TRUE,
  academic_session_id UUID REFERENCES academic_sessions(id),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_students_parent    ON students(parent_profile_id);
CREATE INDEX IF NOT EXISTS idx_students_standard  ON students(standard);
CREATE INDEX IF NOT EXISTS idx_students_session   ON students(academic_session_id);

-- ────────────────────────────────────────────────────────────────────────────
-- 2.5  Subjects
-- ────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS subjects (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  code        TEXT,
  standard    standard_type,
  board       board_type,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (name, standard, board)
);

-- ────────────────────────────────────────────────────────────────────────────
-- 2.6  Batches
-- ────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS batches (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name                TEXT NOT NULL,
  subject_id          UUID REFERENCES subjects(id) ON DELETE SET NULL,
  standard            standard_type NOT NULL,
  board               board_type NOT NULL DEFAULT 'GSEB',
  teacher_profile_id  UUID REFERENCES profiles(id) ON DELETE SET NULL,
  schedule_info       TEXT,                    -- e.g. "Mon/Wed/Fri 4-5 PM"
  max_students        INT DEFAULT 40,
  academic_session_id UUID REFERENCES academic_sessions(id),
  is_active           BOOLEAN NOT NULL DEFAULT TRUE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_batches_teacher  ON batches(teacher_profile_id);
CREATE INDEX IF NOT EXISTS idx_batches_standard ON batches(standard);

-- ────────────────────────────────────────────────────────────────────────────
-- 2.7  Batch ↔ Student  (many-to-many)
-- ────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS batch_students (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id    UUID NOT NULL REFERENCES batches(id)   ON DELETE CASCADE,
  student_id  UUID NOT NULL REFERENCES students(id)  ON DELETE CASCADE,
  joined_at   DATE NOT NULL DEFAULT CURRENT_DATE,
  left_at     DATE,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (batch_id, student_id)
);

CREATE INDEX IF NOT EXISTS idx_bs_batch   ON batch_students(batch_id);
CREATE INDEX IF NOT EXISTS idx_bs_student ON batch_students(student_id);

-- ────────────────────────────────────────────────────────────────────────────
-- 2.8  Attendance
-- ────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS attendance (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id    UUID NOT NULL REFERENCES batches(id)   ON DELETE CASCADE,
  student_id  UUID NOT NULL REFERENCES students(id)  ON DELETE CASCADE,
  date        DATE NOT NULL,
  status      attendance_status NOT NULL DEFAULT 'present',
  remarks     TEXT,
  marked_by   UUID REFERENCES profiles(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (batch_id, student_id, date)
);

CREATE INDEX IF NOT EXISTS idx_att_batch_date   ON attendance(batch_id, date);
CREATE INDEX IF NOT EXISTS idx_att_student_date ON attendance(student_id, date);

-- ────────────────────────────────────────────────────────────────────────────
-- 2.9  Attendance Edits Log  (tracks edits made after same day)
-- ────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS attendance_edits_log (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attendance_id   UUID NOT NULL REFERENCES attendance(id) ON DELETE CASCADE,
  old_status      attendance_status NOT NULL,
  new_status      attendance_status NOT NULL,
  old_remarks     TEXT,
  new_remarks     TEXT,
  edited_by       UUID REFERENCES profiles(id),
  edit_reason     TEXT,
  edited_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ael_attendance ON attendance_edits_log(attendance_id);

-- ────────────────────────────────────────────────────────────────────────────
-- 2.10  Tests
-- ────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS tests (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id        UUID NOT NULL REFERENCES batches(id) ON DELETE CASCADE,
  subject_id      UUID REFERENCES subjects(id) ON DELETE SET NULL,
  title           TEXT NOT NULL,
  test_date       DATE NOT NULL,
  total_marks     NUMERIC(6,2) NOT NULL DEFAULT 100,
  description     TEXT,
  created_by      UUID REFERENCES profiles(id),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_tests_batch ON tests(batch_id);

-- ────────────────────────────────────────────────────────────────────────────
-- 2.11  Test Marks (student scores)
-- ────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS test_marks (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  test_id       UUID NOT NULL REFERENCES tests(id)    ON DELETE CASCADE,
  student_id    UUID NOT NULL REFERENCES students(id)  ON DELETE CASCADE,
  marks_obtained NUMERIC(6,2),
  is_absent     BOOLEAN NOT NULL DEFAULT FALSE,
  remarks       TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (test_id, student_id)
);

CREATE INDEX IF NOT EXISTS idx_tm_test    ON test_marks(test_id);
CREATE INDEX IF NOT EXISTS idx_tm_student ON test_marks(student_id);

-- ────────────────────────────────────────────────────────────────────────────
-- 2.12  Fee Plans
-- ────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS fee_plans (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name                TEXT NOT NULL,
  standard            standard_type NOT NULL,
  board               board_type NOT NULL DEFAULT 'GSEB',
  plan_type           fee_plan_type NOT NULL DEFAULT 'monthly',
  base_amount         NUMERIC(10,2) NOT NULL,
  academic_session_id UUID REFERENCES academic_sessions(id),
  description         TEXT,
  is_active           BOOLEAN NOT NULL DEFAULT TRUE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ────────────────────────────────────────────────────────────────────────────
-- 2.13  Fee Records  (per student per period)
-- ────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS fee_records (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id        UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  fee_plan_id       UUID REFERENCES fee_plans(id) ON DELETE SET NULL,
  period_label      TEXT NOT NULL,             -- e.g. 'Oct 2026', 'Q1 2026-27'
  total_amount      NUMERIC(10,2) NOT NULL,
  discount_amount   NUMERIC(10,2) NOT NULL DEFAULT 0,
  discount_reason   TEXT,
  net_amount        NUMERIC(10,2) GENERATED ALWAYS AS (total_amount - discount_amount) STORED,
  paid_amount       NUMERIC(10,2) NOT NULL DEFAULT 0,
  balance           NUMERIC(10,2) GENERATED ALWAYS AS (total_amount - discount_amount - paid_amount) STORED,
  status            payment_status NOT NULL DEFAULT 'upcoming',
  due_date          DATE NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_fr_student ON fee_records(student_id);
CREATE INDEX IF NOT EXISTS idx_fr_status  ON fee_records(status);
CREATE INDEX IF NOT EXISTS idx_fr_due     ON fee_records(due_date);

-- ────────────────────────────────────────────────────────────────────────────
-- 2.14  Fee Payments  (individual payment transactions)
-- ────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS fee_payments (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fee_record_id   UUID NOT NULL REFERENCES fee_records(id) ON DELETE CASCADE,
  amount          NUMERIC(10,2) NOT NULL,
  payment_mode    payment_mode NOT NULL DEFAULT 'cash',
  payment_date    DATE NOT NULL DEFAULT CURRENT_DATE,
  receipt_number  TEXT,
  notes           TEXT,
  received_by     UUID REFERENCES profiles(id),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_fp_record ON fee_payments(fee_record_id);

-- ────────────────────────────────────────────────────────────────────────────
-- 2.15  Fee Audit Log  (automatic trigger-based logging)
-- ────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS fee_audit_log (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fee_record_id   UUID REFERENCES fee_records(id) ON DELETE SET NULL,
  action          TEXT NOT NULL,               -- 'INSERT','UPDATE','DELETE'
  old_data        JSONB,
  new_data        JSONB,
  changed_by      UUID,                        -- auth.uid() at time of change
  changed_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_fal_record ON fee_audit_log(fee_record_id);

-- ────────────────────────────────────────────────────────────────────────────
-- 2.16  Notifications / Announcements
-- ────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS announcements (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title           TEXT NOT NULL,
  body            TEXT,
  target_role     app_role,                    -- NULL = all roles
  target_standard standard_type,               -- NULL = all standards
  target_batch_id UUID REFERENCES batches(id) ON DELETE SET NULL,
  created_by      UUID REFERENCES profiles(id),
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ════════════════════════════════════════════════════════════════════════════
-- 3.  UPDATED_AT TRIGGERS  (auto-set updated_at on row modification)
-- ════════════════════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$ DECLARE
  _tbl TEXT;
BEGIN
  FOREACH _tbl IN ARRAY ARRAY[
    'institute_settings','academic_sessions','profiles','students',
    'subjects','batches','attendance','tests','test_marks',
    'fee_plans','fee_records'
  ] LOOP
    EXECUTE format(
      'DROP TRIGGER IF EXISTS trg_updated_at ON %I; '
      'CREATE TRIGGER trg_updated_at BEFORE UPDATE ON %I '
      'FOR EACH ROW EXECUTE FUNCTION set_updated_at();',
      _tbl, _tbl
    );
  END LOOP;
END $$;

-- ════════════════════════════════════════════════════════════════════════════
-- 4.  FEE AUDIT LOG TRIGGER
-- ════════════════════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION fn_fee_audit()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO fee_audit_log(fee_record_id, action, new_data, changed_by)
    VALUES (NEW.id, 'INSERT', to_jsonb(NEW), auth.uid());
    RETURN NEW;
  ELSIF TG_OP = 'UPDATE' THEN
    INSERT INTO fee_audit_log(fee_record_id, action, old_data, new_data, changed_by)
    VALUES (NEW.id, 'UPDATE', to_jsonb(OLD), to_jsonb(NEW), auth.uid());
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    INSERT INTO fee_audit_log(fee_record_id, action, old_data, changed_by)
    VALUES (OLD.id, 'DELETE', to_jsonb(OLD), auth.uid());
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_fee_audit ON fee_records;
CREATE TRIGGER trg_fee_audit
  AFTER INSERT OR UPDATE OR DELETE ON fee_records
  FOR EACH ROW EXECUTE FUNCTION fn_fee_audit();

-- ════════════════════════════════════════════════════════════════════════════
-- 5.  ATTENDANCE EDIT LOG TRIGGER (logs changes made after same day)
-- ════════════════════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION fn_attendance_edit_log()
RETURNS TRIGGER AS $$
BEGIN
  -- Only log if the attendance date is before today (i.e. retroactive edit)
  IF OLD.date < CURRENT_DATE THEN
    INSERT INTO attendance_edits_log(
      attendance_id, old_status, new_status,
      old_remarks, new_remarks, edited_by
    ) VALUES (
      NEW.id, OLD.status, NEW.status,
      OLD.remarks, NEW.remarks, auth.uid()
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_attendance_edit_log ON attendance;
CREATE TRIGGER trg_attendance_edit_log
  AFTER UPDATE ON attendance
  FOR EACH ROW EXECUTE FUNCTION fn_attendance_edit_log();

-- ════════════════════════════════════════════════════════════════════════════
-- 6.  RLS HELPER FUNCTIONS
-- ════════════════════════════════════════════════════════════════════════════

-- 6a. Get the current user's role
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS app_role AS $$
  SELECT role FROM profiles WHERE id = auth.uid();
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- 6b. Check if current user (teacher) is assigned to a given batch
CREATE OR REPLACE FUNCTION public.is_my_batch(p_batch_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM batches
    WHERE id = p_batch_id
      AND teacher_profile_id = auth.uid()
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- 6c. Check if current user (parent) is linked to a given student
CREATE OR REPLACE FUNCTION public.is_my_student(p_student_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM students
    WHERE id = p_student_id
      AND parent_profile_id = auth.uid()
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- 6d. Check if teachers are allowed to view fee data
CREATE OR REPLACE FUNCTION public.teachers_can_view_fees()
RETURNS BOOLEAN AS $$
  SELECT COALESCE(
    (SELECT allow_teachers_fee_view FROM institute_settings LIMIT 1),
    FALSE
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- 6e. Get student IDs belonging to a batch
CREATE OR REPLACE FUNCTION public.my_batch_student_ids()
RETURNS SETOF UUID AS $$
  SELECT bs.student_id
  FROM batch_students bs
  JOIN batches b ON b.id = bs.batch_id
  WHERE b.teacher_profile_id = auth.uid()
    AND bs.is_active = TRUE;
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- ════════════════════════════════════════════════════════════════════════════
-- 7.  ROW LEVEL SECURITY POLICIES
-- ════════════════════════════════════════════════════════════════════════════

-- ─── Helper: enable RLS on all tables ───────────────────────────────────────
DO $$ DECLARE
  _tbl TEXT;
BEGIN
  FOREACH _tbl IN ARRAY ARRAY[
    'institute_settings','academic_sessions','profiles','students',
    'subjects','batches','batch_students','attendance',
    'attendance_edits_log','tests','test_marks',
    'fee_plans','fee_records','fee_payments','fee_audit_log',
    'announcements'
  ] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', _tbl);
  END LOOP;
END $$;

-- ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌
-- 7.1  institute_settings
-- ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌
CREATE POLICY "Anyone authenticated can read settings"
  ON institute_settings FOR SELECT
  TO authenticated
  USING (TRUE);

CREATE POLICY "Only admin can modify settings"
  ON institute_settings FOR ALL
  TO authenticated
  USING  (get_my_role() = 'admin')
  WITH CHECK (get_my_role() = 'admin');

-- ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌
-- 7.2  academic_sessions
-- ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌
CREATE POLICY "Anyone can read sessions"
  ON academic_sessions FOR SELECT
  TO authenticated
  USING (TRUE);

CREATE POLICY "Admin manages sessions"
  ON academic_sessions FOR ALL
  TO authenticated
  USING  (get_my_role() = 'admin')
  WITH CHECK (get_my_role() = 'admin');

-- ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌
-- 7.3  profiles
-- ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌
CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    id = auth.uid()
    OR get_my_role() = 'admin'
    OR get_my_role() = 'teacher'   -- teachers see other profiles for display names
  );

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING  (id = auth.uid() OR get_my_role() = 'admin')
  WITH CHECK (id = auth.uid() OR get_my_role() = 'admin');

CREATE POLICY "Admin can insert profiles"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (get_my_role() = 'admin' OR id = auth.uid());

CREATE POLICY "Admin can delete profiles"
  ON profiles FOR DELETE
  TO authenticated
  USING (get_my_role() = 'admin');

-- ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌
-- 7.4  students
-- ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌
CREATE POLICY "Admin sees all students"
  ON students FOR SELECT
  TO authenticated
  USING (get_my_role() = 'admin');

CREATE POLICY "Teacher sees students in assigned batches"
  ON students FOR SELECT
  TO authenticated
  USING (
    get_my_role() = 'teacher'
    AND id IN (SELECT public.my_batch_student_ids())
  );

CREATE POLICY "Parent sees own children"
  ON students FOR SELECT
  TO authenticated
  USING (
    get_my_role() = 'parent_student'
    AND parent_profile_id = auth.uid()
  );

CREATE POLICY "Admin manages students"
  ON students FOR ALL
  TO authenticated
  USING  (get_my_role() = 'admin')
  WITH CHECK (get_my_role() = 'admin');

-- ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌
-- 7.5  subjects
-- ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌
CREATE POLICY "Anyone can read subjects"
  ON subjects FOR SELECT
  TO authenticated
  USING (TRUE);

CREATE POLICY "Admin manages subjects"
  ON subjects FOR ALL
  TO authenticated
  USING  (get_my_role() = 'admin')
  WITH CHECK (get_my_role() = 'admin');

-- ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌
-- 7.6  batches
-- ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌
CREATE POLICY "Admin sees all batches"
  ON batches FOR SELECT
  TO authenticated
  USING (get_my_role() = 'admin');

CREATE POLICY "Teacher sees assigned batches"
  ON batches FOR SELECT
  TO authenticated
  USING (
    get_my_role() = 'teacher'
    AND teacher_profile_id = auth.uid()
  );

CREATE POLICY "Parent sees child batches"
  ON batches FOR SELECT
  TO authenticated
  USING (
    get_my_role() = 'parent_student'
    AND id IN (
      SELECT bs.batch_id FROM batch_students bs
      JOIN students s ON s.id = bs.student_id
      WHERE s.parent_profile_id = auth.uid()
    )
  );

CREATE POLICY "Admin manages batches"
  ON batches FOR ALL
  TO authenticated
  USING  (get_my_role() = 'admin')
  WITH CHECK (get_my_role() = 'admin');

-- ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌
-- 7.7  batch_students
-- ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌
CREATE POLICY "Admin sees all batch_students"
  ON batch_students FOR SELECT
  TO authenticated
  USING (get_my_role() = 'admin');

CREATE POLICY "Teacher sees own batch students"
  ON batch_students FOR SELECT
  TO authenticated
  USING (
    get_my_role() = 'teacher'
    AND is_my_batch(batch_id)
  );

CREATE POLICY "Parent sees own child batch enrollment"
  ON batch_students FOR SELECT
  TO authenticated
  USING (
    get_my_role() = 'parent_student'
    AND is_my_student(student_id)
  );

CREATE POLICY "Admin manages batch_students"
  ON batch_students FOR ALL
  TO authenticated
  USING  (get_my_role() = 'admin')
  WITH CHECK (get_my_role() = 'admin');

-- ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌
-- 7.8  attendance
-- ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌
CREATE POLICY "Admin sees all attendance"
  ON attendance FOR SELECT
  TO authenticated
  USING (get_my_role() = 'admin');

CREATE POLICY "Teacher sees own batch attendance"
  ON attendance FOR SELECT
  TO authenticated
  USING (
    get_my_role() = 'teacher'
    AND is_my_batch(batch_id)
  );

CREATE POLICY "Parent sees child attendance"
  ON attendance FOR SELECT
  TO authenticated
  USING (
    get_my_role() = 'parent_student'
    AND is_my_student(student_id)
  );

CREATE POLICY "Admin manages attendance"
  ON attendance FOR ALL
  TO authenticated
  USING  (get_my_role() = 'admin')
  WITH CHECK (get_my_role() = 'admin');

CREATE POLICY "Teacher manages own batch attendance"
  ON attendance FOR INSERT
  TO authenticated
  WITH CHECK (
    get_my_role() = 'teacher'
    AND is_my_batch(batch_id)
  );

CREATE POLICY "Teacher updates own batch attendance"
  ON attendance FOR UPDATE
  TO authenticated
  USING (
    get_my_role() = 'teacher'
    AND is_my_batch(batch_id)
  )
  WITH CHECK (
    get_my_role() = 'teacher'
    AND is_my_batch(batch_id)
  );

-- ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌
-- 7.9  attendance_edits_log
-- ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌
CREATE POLICY "Admin sees all attendance edits"
  ON attendance_edits_log FOR SELECT
  TO authenticated
  USING (get_my_role() = 'admin');

CREATE POLICY "Teacher sees own batch attendance edits"
  ON attendance_edits_log FOR SELECT
  TO authenticated
  USING (
    get_my_role() = 'teacher'
    AND attendance_id IN (
      SELECT a.id FROM attendance a WHERE is_my_batch(a.batch_id)
    )
  );

-- ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌
-- 7.10  tests
-- ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌
CREATE POLICY "Admin sees all tests"
  ON tests FOR SELECT
  TO authenticated
  USING (get_my_role() = 'admin');

CREATE POLICY "Teacher sees own batch tests"
  ON tests FOR SELECT
  TO authenticated
  USING (
    get_my_role() = 'teacher'
    AND is_my_batch(batch_id)
  );

CREATE POLICY "Parent sees child batch tests"
  ON tests FOR SELECT
  TO authenticated
  USING (
    get_my_role() = 'parent_student'
    AND batch_id IN (
      SELECT bs.batch_id FROM batch_students bs
      JOIN students s ON s.id = bs.student_id
      WHERE s.parent_profile_id = auth.uid()
    )
  );

CREATE POLICY "Admin manages tests"
  ON tests FOR ALL
  TO authenticated
  USING  (get_my_role() = 'admin')
  WITH CHECK (get_my_role() = 'admin');

CREATE POLICY "Teacher manages own batch tests"
  ON tests FOR INSERT
  TO authenticated
  WITH CHECK (
    get_my_role() = 'teacher'
    AND is_my_batch(batch_id)
  );

CREATE POLICY "Teacher updates own batch tests"
  ON tests FOR UPDATE
  TO authenticated
  USING (
    get_my_role() = 'teacher'
    AND is_my_batch(batch_id)
  )
  WITH CHECK (
    get_my_role() = 'teacher'
    AND is_my_batch(batch_id)
  );

-- ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌
-- 7.11  test_marks
-- ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌
CREATE POLICY "Admin sees all marks"
  ON test_marks FOR SELECT
  TO authenticated
  USING (get_my_role() = 'admin');

CREATE POLICY "Teacher sees own batch test marks"
  ON test_marks FOR SELECT
  TO authenticated
  USING (
    get_my_role() = 'teacher'
    AND test_id IN (SELECT t.id FROM tests t WHERE is_my_batch(t.batch_id))
  );

CREATE POLICY "Parent sees own child marks"
  ON test_marks FOR SELECT
  TO authenticated
  USING (
    get_my_role() = 'parent_student'
    AND is_my_student(student_id)
  );

CREATE POLICY "Admin manages marks"
  ON test_marks FOR ALL
  TO authenticated
  USING  (get_my_role() = 'admin')
  WITH CHECK (get_my_role() = 'admin');

CREATE POLICY "Teacher manages own batch marks"
  ON test_marks FOR INSERT
  TO authenticated
  WITH CHECK (
    get_my_role() = 'teacher'
    AND test_id IN (SELECT t.id FROM tests t WHERE is_my_batch(t.batch_id))
  );

CREATE POLICY "Teacher updates own batch marks"
  ON test_marks FOR UPDATE
  TO authenticated
  USING (
    get_my_role() = 'teacher'
    AND test_id IN (SELECT t.id FROM tests t WHERE is_my_batch(t.batch_id))
  )
  WITH CHECK (
    get_my_role() = 'teacher'
    AND test_id IN (SELECT t.id FROM tests t WHERE is_my_batch(t.batch_id))
  );

-- ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌
-- 7.12  fee_plans
-- ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌
CREATE POLICY "Admin sees all fee plans"
  ON fee_plans FOR SELECT
  TO authenticated
  USING (get_my_role() = 'admin');

CREATE POLICY "Teacher sees fee plans if allowed"
  ON fee_plans FOR SELECT
  TO authenticated
  USING (
    get_my_role() = 'teacher'
    AND teachers_can_view_fees()
  );

CREATE POLICY "Parent sees fee plans"
  ON fee_plans FOR SELECT
  TO authenticated
  USING (get_my_role() = 'parent_student');

CREATE POLICY "Admin manages fee plans"
  ON fee_plans FOR ALL
  TO authenticated
  USING  (get_my_role() = 'admin')
  WITH CHECK (get_my_role() = 'admin');

-- ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌
-- 7.13  fee_records
-- ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌
CREATE POLICY "Admin sees all fee records"
  ON fee_records FOR SELECT
  TO authenticated
  USING (get_my_role() = 'admin');

CREATE POLICY "Teacher sees fee records if allowed"
  ON fee_records FOR SELECT
  TO authenticated
  USING (
    get_my_role() = 'teacher'
    AND teachers_can_view_fees()
  );

CREATE POLICY "Parent sees own child fee records"
  ON fee_records FOR SELECT
  TO authenticated
  USING (
    get_my_role() = 'parent_student'
    AND is_my_student(student_id)
  );

CREATE POLICY "Admin manages fee records"
  ON fee_records FOR ALL
  TO authenticated
  USING  (get_my_role() = 'admin')
  WITH CHECK (get_my_role() = 'admin');

-- ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌
-- 7.14  fee_payments
-- ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌
CREATE POLICY "Admin sees all fee payments"
  ON fee_payments FOR SELECT
  TO authenticated
  USING (get_my_role() = 'admin');

CREATE POLICY "Teacher sees fee payments if allowed"
  ON fee_payments FOR SELECT
  TO authenticated
  USING (
    get_my_role() = 'teacher'
    AND teachers_can_view_fees()
  );

CREATE POLICY "Parent sees own child fee payments"
  ON fee_payments FOR SELECT
  TO authenticated
  USING (
    get_my_role() = 'parent_student'
    AND fee_record_id IN (
      SELECT fr.id FROM fee_records fr WHERE is_my_student(fr.student_id)
    )
  );

CREATE POLICY "Admin manages fee payments"
  ON fee_payments FOR ALL
  TO authenticated
  USING  (get_my_role() = 'admin')
  WITH CHECK (get_my_role() = 'admin');

-- ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌
-- 7.15  fee_audit_log
-- ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌
CREATE POLICY "Only admin sees fee audit log"
  ON fee_audit_log FOR SELECT
  TO authenticated
  USING (get_my_role() = 'admin');

-- ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌
-- 7.16  announcements
-- ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌
CREATE POLICY "Anyone can read relevant announcements"
  ON announcements FOR SELECT
  TO authenticated
  USING (
    is_active = TRUE
    AND (target_role IS NULL OR target_role = get_my_role())
  );

CREATE POLICY "Admin manages announcements"
  ON announcements FOR ALL
  TO authenticated
  USING  (get_my_role() = 'admin')
  WITH CHECK (get_my_role() = 'admin');

CREATE POLICY "Teacher can create announcements"
  ON announcements FOR INSERT
  TO authenticated
  WITH CHECK (get_my_role() = 'teacher');

-- ════════════════════════════════════════════════════════════════════════════
-- 8.  PROFILE AUTO-CREATE ON AUTH SIGNUP  (via trigger on auth.users)
-- ════════════════════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, role, full_name, email)
  VALUES (
    NEW.id,
    COALESCE((NEW.raw_user_meta_data->>'role')::app_role, 'parent_student'),
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    NEW.email
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ════════════════════════════════════════════════════════════════════════════
-- DONE — Schema migration complete.
-- ════════════════════════════════════════════════════════════════════════════
