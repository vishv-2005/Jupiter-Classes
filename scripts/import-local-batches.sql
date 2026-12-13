BEGIN;

LOCK TABLE public.batches, public.students, public.batch_students IN SHARE ROW EXCLUSIVE MODE;

CREATE TEMP TABLE roster_batches ON COMMIT DROP AS
SELECT entry->>'batchName' AS name, (entry->>'standard')::public.standard_type AS standard,
       initcap(entry->>'period') AS schedule, entry->'students' AS students
FROM jsonb_array_elements(convert_from(decode('__ROSTER_HEX__', 'hex'), 'UTF8')::jsonb) AS roster(entry);

CREATE TEMP TABLE roster_students ON COMMIT DROP AS
SELECT batch.name AS batch_name, batch.standard, student.enrollment, student.name, student.phone
FROM roster_batches AS batch
CROSS JOIN LATERAL jsonb_to_recordset(batch.students) AS student(enrollment text, name text, phone text);

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'students'
      AND column_name = 'parent_profile_id' AND is_nullable = 'NO'
  ) THEN
    RAISE EXCEPTION 'Roster import: Apply migration 005 before importing students.';
  END IF;
  IF EXISTS (
    SELECT 1 FROM roster_batches AS source
    JOIN public.batches AS existing ON lower(btrim(existing.name)) = lower(source.name)
    GROUP BY source.name
    HAVING count(*) > 1 OR bool_or(existing.standard <> source.standard OR NOT existing.is_active)
  ) THEN
    RAISE EXCEPTION 'Roster import: An existing batch name is ambiguous or conflicts with the roster.';
  END IF;
  IF EXISTS (
    SELECT 1 FROM roster_students AS source
    JOIN public.students AS existing ON existing.enrollment_number = source.enrollment
    WHERE existing.standard <> source.standard OR lower(existing.full_name) <> lower(source.name) OR NOT existing.is_active
  ) OR EXISTS (
    SELECT 1 FROM roster_students AS source
    JOIN public.students AS existing ON existing.standard = source.standard
      AND lower(regexp_replace(btrim(existing.full_name), '\s+', ' ', 'g')) = lower(source.name)
    WHERE existing.enrollment_number IS DISTINCT FROM source.enrollment
  ) THEN
    RAISE EXCEPTION 'Roster import: Resolve conflicting or pre-existing student records before importing.';
  END IF;
END $$;

INSERT INTO public.batches (name, standard, schedule_info, max_students)
SELECT source.name, source.standard, source.schedule, greatest(40, jsonb_array_length(source.students))
FROM roster_batches AS source
WHERE NOT EXISTS (
  SELECT 1 FROM public.batches AS existing WHERE lower(btrim(existing.name)) = lower(source.name)
);

INSERT INTO public.students (enrollment_number, full_name, standard, phone, board)
SELECT source.enrollment, source.name, source.standard, source.phone, batch.board
FROM roster_students AS source
JOIN public.batches AS batch ON lower(btrim(batch.name)) = lower(source.batch_name)
ON CONFLICT (enrollment_number) WHERE enrollment_number IS NOT NULL DO NOTHING;

INSERT INTO public.batch_students (batch_id, student_id)
SELECT batch.id, student.id
FROM roster_students AS source
JOIN public.batches AS batch ON lower(btrim(batch.name)) = lower(source.batch_name)
JOIN public.students AS student ON student.enrollment_number = source.enrollment
ON CONFLICT (batch_id, student_id) DO NOTHING;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM roster_students AS source
    JOIN public.batches AS batch ON lower(btrim(batch.name)) = lower(source.batch_name)
    JOIN public.students AS student ON student.enrollment_number = source.enrollment
    JOIN public.batch_students AS membership ON membership.batch_id = batch.id AND membership.student_id = student.id
    WHERE NOT membership.is_active
  ) THEN
    RAISE EXCEPTION 'Roster import: An existing enrollment is inactive. Review it before importing.';
  END IF;
END $$;

SELECT format('Verified %s batches and %s active enrollments.',
              count(DISTINCT batch.id), count(*))
FROM roster_students AS source
JOIN public.batches AS batch ON lower(btrim(batch.name)) = lower(source.batch_name)
JOIN public.students AS student ON student.enrollment_number = source.enrollment
JOIN public.batch_students AS membership ON membership.batch_id = batch.id AND membership.student_id = student.id
WHERE membership.is_active;

COMMIT;
