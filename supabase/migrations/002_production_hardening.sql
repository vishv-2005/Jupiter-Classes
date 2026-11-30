-- Jupiter Classes production hardening.
-- Apply after 001_schema.sql. This migration is intentionally idempotent.

BEGIN;

-- Required operational fields and normalized many-to-many teacher assignments.
ALTER TABLE public.students
  ADD COLUMN IF NOT EXISTS enrollment_number TEXT,
  ADD COLUMN IF NOT EXISTS admission_date DATE NOT NULL DEFAULT CURRENT_DATE;

CREATE UNIQUE INDEX IF NOT EXISTS uq_students_enrollment_number
  ON public.students (enrollment_number)
  WHERE enrollment_number IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.batch_teachers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id UUID NOT NULL REFERENCES public.batches(id) ON DELETE CASCADE,
  teacher_profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (batch_id, teacher_profile_id)
);

INSERT INTO public.batch_teachers (batch_id, teacher_profile_id)
SELECT id, teacher_profile_id
FROM public.batches
WHERE teacher_profile_id IS NOT NULL
ON CONFLICT (batch_id, teacher_profile_id) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.timetable_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id UUID NOT NULL REFERENCES public.batches(id) ON DELETE CASCADE,
  teacher_profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  weekday SMALLINT NOT NULL CHECK (weekday BETWEEN 1 AND 7),
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  room TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (end_time > start_time),
  UNIQUE (batch_id, weekday, start_time)
);

DROP TRIGGER IF EXISTS trg_updated_at ON public.timetable_slots;
CREATE TRIGGER trg_updated_at
  BEFORE UPDATE ON public.timetable_slots
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Data-integrity constraints. Existing installations must fix invalid rows before
-- validation; a fresh installation validates these immediately.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_sessions_dates') THEN
    ALTER TABLE public.academic_sessions
      ADD CONSTRAINT chk_sessions_dates CHECK (end_date >= start_date) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_batches_capacity') THEN
    ALTER TABLE public.batches
      ADD CONSTRAINT chk_batches_capacity CHECK (max_students IS NULL OR max_students > 0) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_tests_total_marks') THEN
    ALTER TABLE public.tests
      ADD CONSTRAINT chk_tests_total_marks CHECK (total_marks > 0) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_test_marks_nonnegative') THEN
    ALTER TABLE public.test_marks
      ADD CONSTRAINT chk_test_marks_nonnegative
      CHECK (marks_obtained IS NULL OR marks_obtained >= 0) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_fee_plan_amount') THEN
    ALTER TABLE public.fee_plans
      ADD CONSTRAINT chk_fee_plan_amount CHECK (base_amount >= 0) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_fee_record_amounts') THEN
    ALTER TABLE public.fee_records
      ADD CONSTRAINT chk_fee_record_amounts CHECK (
        total_amount >= 0 AND discount_amount >= 0 AND
        discount_amount <= total_amount AND paid_amount >= 0 AND
        paid_amount <= total_amount - discount_amount
      ) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_fee_payment_amount') THEN
    ALTER TABLE public.fee_payments
      ADD CONSTRAINT chk_fee_payment_amount CHECK (amount > 0) NOT VALID;
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS uq_current_academic_session
  ON public.academic_sessions (is_current)
  WHERE is_current = TRUE;
CREATE UNIQUE INDEX IF NOT EXISTS uq_institute_settings_singleton
  ON public.institute_settings ((TRUE));
CREATE UNIQUE INDEX IF NOT EXISTS uq_fee_payments_receipt
  ON public.fee_payments (receipt_number)
  WHERE receipt_number IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_announcements_target_batch ON public.announcements(target_batch_id);
CREATE INDEX IF NOT EXISTS idx_timetable_batch_day ON public.timetable_slots(batch_id, weekday);

INSERT INTO public.institute_settings (name, address, current_academic_year)
SELECT 'Jupiter Classes', 'Padra, Vadodara, Gujarat', '2026-27'
WHERE NOT EXISTS (SELECT 1 FROM public.institute_settings);

-- Harden all SECURITY DEFINER helpers against search-path manipulation.
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS app_role
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public, pg_temp
AS $$ SELECT role FROM public.profiles WHERE id = auth.uid(); $$;

CREATE OR REPLACE FUNCTION public.is_my_batch(p_batch_id UUID)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.batch_teachers
    WHERE batch_id = p_batch_id AND teacher_profile_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION public.is_my_student(p_student_id UUID)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.students
    WHERE id = p_student_id AND parent_profile_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION public.teachers_can_view_fees()
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT COALESCE((SELECT allow_teachers_fee_view FROM public.institute_settings LIMIT 1), FALSE);
$$;

CREATE OR REPLACE FUNCTION public.my_batch_student_ids()
RETURNS SETOF UUID
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT DISTINCT bs.student_id
  FROM public.batch_students bs
  JOIN public.batch_teachers bt ON bt.batch_id = bs.batch_id
  WHERE bt.teacher_profile_id = auth.uid() AND bs.is_active = TRUE;
$$;

REVOKE ALL ON FUNCTION public.get_my_role() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_my_batch(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_my_student(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.teachers_can_view_fees() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.my_batch_student_ids() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_my_role() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_my_batch(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_my_student(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.teachers_can_view_fees() TO authenticated;
GRANT EXECUTE ON FUNCTION public.my_batch_student_ids() TO authenticated;

-- Legacy audit trigger functions from migration 001 also run with elevated
-- privileges. A fixed search path prevents object-shadowing attacks.
ALTER FUNCTION public.fn_fee_audit() SET search_path = public, pg_temp;
ALTER FUNCTION public.fn_attendance_edit_log() SET search_path = public, pg_temp;
REVOKE ALL ON FUNCTION public.fn_fee_audit() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.fn_attendance_edit_log() FROM PUBLIC;

-- New accounts are always least-privileged. Elevated roles must be assigned by
-- an existing administrator through the server-only administration endpoint.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  INSERT INTO public.profiles (id, role, full_name, phone, email)
  VALUES (
    NEW.id,
    'parent_student',
    COALESCE(NULLIF(NEW.raw_user_meta_data->>'full_name', ''), NEW.email, NEW.phone, 'New user'),
    NEW.phone,
    NEW.email
  );
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.protect_profile_security_fields()
RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF auth.uid() = OLD.id AND public.get_my_role() <> 'admin' THEN
    IF NEW.id IS DISTINCT FROM OLD.id
      OR NEW.role IS DISTINCT FROM OLD.role
      OR NEW.is_active IS DISTINCT FROM OLD.is_active
      OR NEW.email IS DISTINCT FROM OLD.email
      OR NEW.phone IS DISTINCT FROM OLD.phone THEN
      RAISE EXCEPTION 'Only an administrator may change profile security fields';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profile_security_fields ON public.profiles;
CREATE TRIGGER trg_protect_profile_security_fields
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_profile_security_fields();

-- Relationship-safe teacher writes.
DROP POLICY IF EXISTS "Teacher manages own batch attendance" ON public.attendance;
DROP POLICY IF EXISTS "Teacher updates own batch attendance" ON public.attendance;
DROP POLICY IF EXISTS "Teacher inserts valid own batch attendance" ON public.attendance;
DROP POLICY IF EXISTS "Teacher updates valid own batch attendance" ON public.attendance;
CREATE POLICY "Teacher inserts valid own batch attendance"
  ON public.attendance FOR INSERT TO authenticated
  WITH CHECK (
    public.get_my_role() = 'teacher'
    AND public.is_my_batch(batch_id)
    AND marked_by = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.batch_students bs
      WHERE bs.batch_id = attendance.batch_id
        AND bs.student_id = attendance.student_id
        AND bs.is_active = TRUE
    )
  );
CREATE POLICY "Teacher updates valid own batch attendance"
  ON public.attendance FOR UPDATE TO authenticated
  USING (public.get_my_role() = 'teacher' AND public.is_my_batch(batch_id))
  WITH CHECK (
    public.get_my_role() = 'teacher'
    AND public.is_my_batch(batch_id)
    AND marked_by = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.batch_students bs
      WHERE bs.batch_id = attendance.batch_id
        AND bs.student_id = attendance.student_id
        AND bs.is_active = TRUE
    )
  );

DROP POLICY IF EXISTS "Teacher manages own batch marks" ON public.test_marks;
DROP POLICY IF EXISTS "Teacher updates own batch marks" ON public.test_marks;
DROP POLICY IF EXISTS "Teacher inserts valid own batch marks" ON public.test_marks;
DROP POLICY IF EXISTS "Teacher updates valid own batch marks" ON public.test_marks;
CREATE POLICY "Teacher inserts valid own batch marks"
  ON public.test_marks FOR INSERT TO authenticated
  WITH CHECK (
    public.get_my_role() = 'teacher'
    AND EXISTS (
      SELECT 1
      FROM public.tests t
      JOIN public.batch_students bs
        ON bs.batch_id = t.batch_id AND bs.student_id = test_marks.student_id AND bs.is_active = TRUE
      WHERE t.id = test_marks.test_id AND public.is_my_batch(t.batch_id)
    )
  );
CREATE POLICY "Teacher updates valid own batch marks"
  ON public.test_marks FOR UPDATE TO authenticated
  USING (
    public.get_my_role() = 'teacher'
    AND test_id IN (SELECT t.id FROM public.tests t WHERE public.is_my_batch(t.batch_id))
  )
  WITH CHECK (
    public.get_my_role() = 'teacher'
    AND EXISTS (
      SELECT 1
      FROM public.tests t
      JOIN public.batch_students bs
        ON bs.batch_id = t.batch_id AND bs.student_id = test_marks.student_id AND bs.is_active = TRUE
      WHERE t.id = test_marks.test_id AND public.is_my_batch(t.batch_id)
    )
  );

-- Profiles may edit display-only fields on their own row; insert and security
-- administration are reserved for the trusted signup trigger/admin.
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admin can insert profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users update own safe profile fields" ON public.profiles;
DROP POLICY IF EXISTS "Only admin inserts profiles" ON public.profiles;
CREATE POLICY "Users update own safe profile fields"
  ON public.profiles FOR UPDATE TO authenticated
  USING (id = auth.uid() OR public.get_my_role() = 'admin')
  WITH CHECK (id = auth.uid() OR public.get_my_role() = 'admin');
CREATE POLICY "Only admin inserts profiles"
  ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (public.get_my_role() = 'admin');

-- Announcements honor role, standard, and batch targets.
DROP POLICY IF EXISTS "Anyone can read relevant announcements" ON public.announcements;
DROP POLICY IF EXISTS "Teacher can create announcements" ON public.announcements;
DROP POLICY IF EXISTS "Users read only targeted announcements" ON public.announcements;
DROP POLICY IF EXISTS "Teacher creates attributable announcements" ON public.announcements;
CREATE POLICY "Users read only targeted announcements"
  ON public.announcements FOR SELECT TO authenticated
  USING (
    is_active = TRUE AND (
      public.get_my_role() = 'admin'
      OR (
        (target_role IS NULL OR target_role = public.get_my_role())
        AND (
          target_batch_id IS NULL
          OR (public.get_my_role() = 'teacher' AND public.is_my_batch(target_batch_id))
          OR (
            public.get_my_role() = 'parent_student'
            AND EXISTS (
              SELECT 1 FROM public.batch_students bs
              JOIN public.students s ON s.id = bs.student_id
              WHERE bs.batch_id = announcements.target_batch_id
                AND s.parent_profile_id = auth.uid() AND bs.is_active = TRUE
            )
          )
        )
        AND (
          target_standard IS NULL
          OR public.get_my_role() = 'teacher'
          OR EXISTS (
            SELECT 1 FROM public.students s
            WHERE s.parent_profile_id = auth.uid()
              AND s.standard = announcements.target_standard AND s.is_active = TRUE
          )
        )
      )
    )
  );
CREATE POLICY "Teacher creates attributable announcements"
  ON public.announcements FOR INSERT TO authenticated
  WITH CHECK (
    public.get_my_role() = 'teacher'
    AND created_by = auth.uid()
    AND (target_batch_id IS NULL OR public.is_my_batch(target_batch_id))
    AND (target_role IS NULL OR target_role IN ('teacher', 'parent_student'))
  );

-- Batch-teacher and timetable authorization.
ALTER TABLE public.batch_teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timetable_slots ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin manages batch teachers" ON public.batch_teachers;
DROP POLICY IF EXISTS "Users read relevant batch teachers" ON public.batch_teachers;
CREATE POLICY "Admin manages batch teachers" ON public.batch_teachers FOR ALL TO authenticated
  USING (public.get_my_role() = 'admin') WITH CHECK (public.get_my_role() = 'admin');
CREATE POLICY "Users read relevant batch teachers" ON public.batch_teachers FOR SELECT TO authenticated
  USING (
    public.get_my_role() = 'admin'
    OR teacher_profile_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.batch_students bs
      JOIN public.students s ON s.id = bs.student_id
      WHERE bs.batch_id = batch_teachers.batch_id AND s.parent_profile_id = auth.uid()
    )
  );
DROP POLICY IF EXISTS "Admin manages timetable" ON public.timetable_slots;
DROP POLICY IF EXISTS "Users read relevant timetable" ON public.timetable_slots;
CREATE POLICY "Admin manages timetable" ON public.timetable_slots FOR ALL TO authenticated
  USING (public.get_my_role() = 'admin') WITH CHECK (public.get_my_role() = 'admin');
CREATE POLICY "Users read relevant timetable" ON public.timetable_slots FOR SELECT TO authenticated
  USING (
    public.get_my_role() = 'admin'
    OR teacher_profile_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.batch_students bs
      JOIN public.students s ON s.id = bs.student_id
      WHERE bs.batch_id = timetable_slots.batch_id AND s.parent_profile_id = auth.uid()
    )
  );

-- Financial entries are immutable and payments are recorded atomically.
DROP POLICY IF EXISTS "Admin manages fee records" ON public.fee_records;
DROP POLICY IF EXISTS "Admin manages fee payments" ON public.fee_payments;
DROP POLICY IF EXISTS "Admin inserts fee records" ON public.fee_records;
DROP POLICY IF EXISTS "Admin updates fee records" ON public.fee_records;
DROP POLICY IF EXISTS "Admin inserts fee payments" ON public.fee_payments;
CREATE POLICY "Admin inserts fee records" ON public.fee_records FOR INSERT TO authenticated
  WITH CHECK (public.get_my_role() = 'admin');

-- No authenticated role receives UPDATE/DELETE access to ledgers, and payment
-- rows have no direct INSERT policy. Only record_fee_payment() may mutate them.
REVOKE UPDATE, DELETE ON public.fee_records FROM authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.fee_payments FROM authenticated;

CREATE SEQUENCE IF NOT EXISTS public.fee_receipt_sequence START 1;

CREATE OR REPLACE FUNCTION public.record_fee_payment(
  p_fee_record_id UUID,
  p_amount NUMERIC,
  p_payment_mode payment_mode,
  p_payment_date DATE DEFAULT CURRENT_DATE,
  p_notes TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_record public.fee_records%ROWTYPE;
  v_payment public.fee_payments%ROWTYPE;
  v_receipt TEXT;
  v_new_paid NUMERIC;
BEGIN
  IF public.get_my_role() <> 'admin' THEN
    RAISE EXCEPTION 'Only administrators may record payments';
  END IF;
  IF p_amount <= 0 THEN RAISE EXCEPTION 'Payment amount must be positive'; END IF;

  SELECT * INTO v_record FROM public.fee_records WHERE id = p_fee_record_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Fee record not found'; END IF;
  IF p_amount > v_record.balance THEN RAISE EXCEPTION 'Payment exceeds outstanding balance'; END IF;

  v_receipt := 'JC-' || to_char(p_payment_date, 'YYYY') || '-' ||
    lpad(nextval('public.fee_receipt_sequence')::TEXT, 6, '0');
  v_new_paid := v_record.paid_amount + p_amount;

  INSERT INTO public.fee_payments (
    fee_record_id, amount, payment_mode, payment_date, receipt_number, notes, received_by
  ) VALUES (
    p_fee_record_id, p_amount, p_payment_mode, p_payment_date, v_receipt, p_notes, auth.uid()
  ) RETURNING * INTO v_payment;

  UPDATE public.fee_records
  SET paid_amount = v_new_paid,
      status = CASE WHEN v_new_paid = net_amount THEN 'paid'::payment_status ELSE 'partial'::payment_status END
  WHERE id = p_fee_record_id;

  RETURN jsonb_build_object('payment_id', v_payment.id, 'receipt_number', v_receipt);
END;
$$;
REVOKE ALL ON FUNCTION public.record_fee_payment(UUID, NUMERIC, payment_mode, DATE, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_fee_payment(UUID, NUMERIC, payment_mode, DATE, TEXT) TO authenticated;

-- Force RLS for every application table. The service role retains its explicit bypass.
DO $$
DECLARE table_name TEXT;
BEGIN
  FOREACH table_name IN ARRAY ARRAY[
    'institute_settings','academic_sessions','profiles','students','subjects','batches',
    'batch_students','batch_teachers','attendance','attendance_edits_log','tests','test_marks',
    'fee_plans','fee_records','fee_payments','fee_audit_log','announcements','timetable_slots'
  ] LOOP
    EXECUTE format('ALTER TABLE public.%I FORCE ROW LEVEL SECURITY', table_name);
  END LOOP;
END $$;

COMMIT;
