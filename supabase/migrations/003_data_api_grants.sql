-- Fresh Supabase projects require explicit Data API permissions. Row-level
-- security continues to determine which records each signed-in user can access.
GRANT USAGE ON SCHEMA public TO authenticated, service_role;

GRANT SELECT ON TABLE
  public.announcements, public.attendance, public.batch_students,
  public.batch_teachers, public.batches, public.fee_audit_log,
  public.fee_payments, public.fee_records, public.institute_settings,
  public.profiles, public.students, public.test_marks, public.tests,
  public.timetable_slots
TO authenticated;

GRANT INSERT ON TABLE
  public.announcements, public.attendance, public.batch_students,
  public.batch_teachers, public.batches, public.fee_records, public.students,
  public.test_marks, public.tests, public.timetable_slots
TO authenticated;

GRANT UPDATE ON TABLE
  public.announcements, public.attendance, public.batch_students,
  public.institute_settings, public.students, public.test_marks
TO authenticated;

GRANT DELETE ON TABLE public.batches TO authenticated;

-- Account provisioning and account status changes use the server-only role.
GRANT SELECT, UPDATE ON TABLE public.profiles TO service_role;
