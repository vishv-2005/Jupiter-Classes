BEGIN;

CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS public.app_role
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public, pg_temp
AS $$ SELECT role FROM public.profiles WHERE id = auth.uid() AND is_active; $$;

CREATE OR REPLACE FUNCTION public.protect_profile_security_fields()
RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF auth.uid() = OLD.id AND public.get_my_role() IS DISTINCT FROM 'admin' THEN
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
  IF public.get_my_role() IS DISTINCT FROM 'admin' THEN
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

DROP POLICY "Users can read own profile" ON public.profiles;
CREATE POLICY "Read own profile or administer accounts" ON public.profiles
  FOR SELECT TO authenticated USING (id = auth.uid() OR public.get_my_role() = 'admin');

DROP POLICY "Teacher sees assigned batches" ON public.batches;
CREATE POLICY "Teacher sees assigned batches" ON public.batches FOR SELECT TO authenticated
  USING (public.get_my_role() = 'teacher' AND public.is_my_batch(id));

REVOKE UPDATE ON public.batches FROM authenticated;
GRANT UPDATE (schedule_info) ON public.batches TO authenticated;
GRANT DELETE ON public.batch_teachers TO authenticated;
CREATE POLICY "Teacher updates assigned batch schedule" ON public.batches FOR UPDATE TO authenticated
  USING (public.get_my_role() = 'teacher' AND is_active AND public.is_my_batch(id))
  WITH CHECK (public.get_my_role() = 'teacher' AND is_active AND public.is_my_batch(id));

CREATE OR REPLACE FUNCTION public.is_parent_in_batch(p_batch_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.batch_students bs JOIN public.students s ON s.id = bs.student_id
    WHERE bs.batch_id = p_batch_id AND bs.is_active AND s.is_active AND s.parent_profile_id = auth.uid()
  );
$$;
REVOKE ALL ON FUNCTION public.is_parent_in_batch(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_parent_in_batch(uuid) TO authenticated;

DROP POLICY "Users read relevant timetable" ON public.timetable_slots;
CREATE POLICY "Users read relevant timetable" ON public.timetable_slots FOR SELECT TO authenticated
  USING (
    (public.get_my_role() = 'teacher' AND public.is_my_batch(batch_id) AND (is_active OR teacher_profile_id = auth.uid())) OR
    (public.get_my_role() = 'parent_student' AND is_active AND public.is_parent_in_batch(batch_id))
  );

ALTER TABLE public.timetable_slots DROP CONSTRAINT timetable_slots_batch_id_weekday_start_time_key;
CREATE UNIQUE INDEX uq_active_timetable_batch_start ON public.timetable_slots (batch_id, weekday, start_time) WHERE is_active;

REVOKE UPDATE ON public.timetable_slots FROM authenticated;
GRANT UPDATE (weekday, start_time, end_time, room, is_active) ON public.timetable_slots TO authenticated;
CREATE POLICY "Teacher adds own assigned timetable slots" ON public.timetable_slots FOR INSERT TO authenticated
  WITH CHECK (public.get_my_role() = 'teacher' AND teacher_profile_id = auth.uid() AND public.is_my_batch(batch_id));
CREATE POLICY "Teacher updates own assigned timetable slots" ON public.timetable_slots FOR UPDATE TO authenticated
  USING (public.get_my_role() = 'teacher' AND teacher_profile_id = auth.uid() AND public.is_my_batch(batch_id))
  WITH CHECK (public.get_my_role() = 'teacher' AND teacher_profile_id = auth.uid() AND public.is_my_batch(batch_id));

CREATE FUNCTION public.timetable_faculty_names()
RETURNS TABLE (id uuid, full_name text) LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT DISTINCT p.id, p.full_name FROM public.profiles p JOIN public.timetable_slots t ON t.teacher_profile_id = p.id
  WHERE t.is_active AND (
    public.get_my_role() = 'admin' OR
    (public.get_my_role() = 'teacher' AND public.is_my_batch(t.batch_id)) OR
    (public.get_my_role() = 'parent_student' AND public.is_parent_in_batch(t.batch_id))
  );
$$;
REVOKE ALL ON FUNCTION public.timetable_faculty_names() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.timetable_faculty_names() TO authenticated;

DROP POLICY "Teacher sees fee records if allowed" ON public.fee_records;
DROP POLICY "Teacher sees fee payments if allowed" ON public.fee_payments;
DROP POLICY "Teacher sees fee plans if allowed" ON public.fee_plans;
ALTER TABLE public.institute_settings ALTER COLUMN allow_teachers_fee_view SET DEFAULT true;
UPDATE public.institute_settings SET allow_teachers_fee_view = true;

CREATE FUNCTION public.teacher_pending_fees()
RETURNS TABLE (id uuid, student_id uuid, period_label text, due_date date, balance numeric)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp
AS $$
  SELECT f.id, f.student_id, f.period_label, f.due_date, f.balance
  FROM public.fee_records f JOIN public.students s ON s.id = f.student_id
  WHERE public.get_my_role() = 'teacher' AND public.teachers_can_view_fees()
    AND s.is_active AND f.balance > 0 AND f.student_id IN (SELECT public.my_batch_student_ids());
$$;
REVOKE ALL ON FUNCTION public.teacher_pending_fees() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.teacher_pending_fees() TO authenticated;

CREATE FUNCTION public.validate_published_mark()
RETURNS trigger LANGUAGE plpgsql SET search_path = public, pg_temp
AS $$
BEGIN
  IF (NEW.is_absent AND NEW.marks_obtained IS NOT NULL) OR
     (NOT NEW.is_absent AND (NEW.marks_obtained IS NULL OR NOT EXISTS (
       SELECT 1 FROM public.tests WHERE id = NEW.test_id AND NEW.marks_obtained BETWEEN 0 AND total_marks
     ))) THEN
    RAISE EXCEPTION 'The mark must be within the test maximum, or marked absent.' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER validate_published_mark BEFORE INSERT OR UPDATE OF test_id, marks_obtained, is_absent
ON public.test_marks FOR EACH ROW EXECUTE FUNCTION public.validate_published_mark();

COMMIT;
