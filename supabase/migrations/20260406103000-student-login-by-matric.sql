-- Allow student login by matric number + password.
-- This helper resolves the student's email for Auth sign-in without exposing full student records.

CREATE OR REPLACE FUNCTION public.get_student_email_by_matric(matric_input TEXT)
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT s.email
  FROM public.students s
  WHERE upper(s.matric_number) = upper(coalesce(matric_input, ''))
    AND s.email IS NOT NULL
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.get_student_email_by_matric(TEXT) TO anon;
GRANT EXECUTE ON FUNCTION public.get_student_email_by_matric(TEXT) TO authenticated;
