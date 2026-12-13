-- Staff can register a student before a verified parent account is available.
-- Existing parent access policies require the student's parent ID to match auth.uid().
ALTER TABLE public.students ALTER COLUMN parent_profile_id DROP NOT NULL;
