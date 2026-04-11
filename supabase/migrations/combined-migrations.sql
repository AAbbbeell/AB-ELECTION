-- ============================================================================
-- AB ELECTION - Combined Migration (Single Source of Truth)
-- Run this file on a fresh database.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ---------------------------------------------------------------------------
-- Base tables
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  matric_number TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  department TEXT NOT NULL,
  level TEXT NOT NULL,
  email TEXT,
  is_eligible BOOLEAN NOT NULL DEFAULT false,
  has_voted BOOLEAN NOT NULL DEFAULT false,
  registered_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  approved_at TIMESTAMP WITH TIME ZONE,
  approved_by UUID REFERENCES auth.users(id)
);

CREATE TABLE IF NOT EXISTS public.candidates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  student_id TEXT NOT NULL,
  position TEXT NOT NULL,
  department TEXT NOT NULL,
  manifesto TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('approved', 'pending', 'rejected')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  voter_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  candidate_id UUID NOT NULL REFERENCES public.candidates(id) ON DELETE CASCADE,
  position TEXT NOT NULL,
  voted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_by UUID DEFAULT NULL,
  UNIQUE(voter_id, position)
);

CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_votes_voter_id ON public.votes(voter_id);
CREATE INDEX IF NOT EXISTS idx_votes_candidate_id ON public.votes(candidate_id);
CREATE INDEX IF NOT EXISTS idx_votes_position ON public.votes(position);

-- ---------------------------------------------------------------------------
-- RLS enablement
-- ---------------------------------------------------------------------------
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- Helper functions
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_admin_user()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users au
    WHERE lower(au.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

GRANT EXECUTE ON FUNCTION public.is_admin_user() TO anon;
GRANT EXECUTE ON FUNCTION public.is_admin_user() TO authenticated;

CREATE OR REPLACE FUNCTION public.is_admin_email_allowed(target_email TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users au
    WHERE lower(au.email) = lower(coalesce(target_email, ''))
  );
$$;

GRANT EXECUTE ON FUNCTION public.is_admin_email_allowed(TEXT) TO anon;
GRANT EXECUTE ON FUNCTION public.is_admin_email_allowed(TEXT) TO authenticated;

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

DROP FUNCTION IF EXISTS public.get_authenticated_users();

CREATE OR REPLACE FUNCTION public.get_authenticated_users()
RETURNS TABLE(email TEXT, created_at TIMESTAMP WITH TIME ZONE, last_sign_in_at TIMESTAMP WITH TIME ZONE)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT au.email::text, au.created_at, au.last_sign_in_at
  FROM auth.users au
  WHERE public.is_admin_user()
    AND au.email IS NOT NULL
    AND length(trim(au.email)) > 0
  ORDER BY au.created_at DESC;
$$;

REVOKE ALL ON FUNCTION public.get_authenticated_users() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_authenticated_users() TO authenticated;

CREATE OR REPLACE FUNCTION public.mark_student_voted()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.students
  SET has_voted = true
  WHERE id = NEW.voter_id;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_mark_student_voted ON public.votes;
CREATE TRIGGER trg_mark_student_voted
AFTER INSERT ON public.votes
FOR EACH ROW
EXECUTE FUNCTION public.mark_student_voted();

-- ---------------------------------------------------------------------------
-- Policies (final/hardened state)
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admin users can view admin list" ON public.admin_users;
DROP POLICY IF EXISTS "Admin users can manage admin list" ON public.admin_users;

CREATE POLICY "Admin users can view admin list"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (public.is_admin_user() OR auth.role() = 'service_role');

CREATE POLICY "Admin users can manage admin list"
  ON public.admin_users
  FOR ALL
  TO authenticated
  USING (public.is_admin_user() OR auth.role() = 'service_role')
  WITH CHECK (public.is_admin_user() OR auth.role() = 'service_role');

DROP POLICY IF EXISTS "Admins can view all students" ON public.students;
DROP POLICY IF EXISTS "Students can view own profile" ON public.students;
DROP POLICY IF EXISTS "Admins can insert students" ON public.students;
DROP POLICY IF EXISTS "Admins can update students" ON public.students;
DROP POLICY IF EXISTS "Admins can delete students" ON public.students;

CREATE POLICY "Admins can view all students"
  ON public.students
  FOR SELECT
  TO authenticated
  USING (public.is_admin_user() OR auth.role() = 'service_role');

CREATE POLICY "Students can view own profile"
  ON public.students
  FOR SELECT
  TO authenticated
  USING (lower(coalesce(email, '')) = lower(coalesce(auth.jwt() ->> 'email', '')));

CREATE POLICY "Admins can insert students"
  ON public.students
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin_user() OR auth.role() = 'service_role');

CREATE POLICY "Admins can update students"
  ON public.students
  FOR UPDATE
  TO authenticated
  USING (public.is_admin_user() OR auth.role() = 'service_role')
  WITH CHECK (public.is_admin_user() OR auth.role() = 'service_role');

CREATE POLICY "Admins can delete students"
  ON public.students
  FOR DELETE
  TO authenticated
  USING (public.is_admin_user() OR auth.role() = 'service_role');

DROP POLICY IF EXISTS "Authenticated users can view approved candidates" ON public.candidates;
DROP POLICY IF EXISTS "Admins can manage candidates" ON public.candidates;

CREATE POLICY "Authenticated users can view approved candidates"
  ON public.candidates
  FOR SELECT
  TO authenticated
  USING (status = 'approved' OR public.is_admin_user() OR auth.role() = 'service_role');

CREATE POLICY "Admins can manage candidates"
  ON public.candidates
  FOR ALL
  TO authenticated
  USING (public.is_admin_user() OR auth.role() = 'service_role')
  WITH CHECK (public.is_admin_user() OR auth.role() = 'service_role');

DROP POLICY IF EXISTS "Admins can view all votes" ON public.votes;
DROP POLICY IF EXISTS "Students can view own votes" ON public.votes;
DROP POLICY IF EXISTS "Students can insert own eligible votes" ON public.votes;
DROP POLICY IF EXISTS "Admins can update votes" ON public.votes;
DROP POLICY IF EXISTS "Admins can delete votes" ON public.votes;

CREATE POLICY "Admins can view all votes"
  ON public.votes
  FOR SELECT
  TO authenticated
  USING (public.is_admin_user() OR auth.role() = 'service_role');

CREATE POLICY "Students can view own votes"
  ON public.votes
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.students s
      WHERE s.id = voter_id
        AND lower(coalesce(s.email, '')) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
  );

CREATE POLICY "Students can insert own eligible votes"
  ON public.votes
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_admin_user()
    OR auth.role() = 'service_role'
    OR EXISTS (
      SELECT 1
      FROM public.students s
      WHERE s.id = voter_id
        AND s.is_eligible = true
        AND lower(coalesce(s.email, '')) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
  );

CREATE POLICY "Admins can update votes"
  ON public.votes
  FOR UPDATE
  TO authenticated
  USING (public.is_admin_user() OR auth.role() = 'service_role')
  WITH CHECK (public.is_admin_user() OR auth.role() = 'service_role');

CREATE POLICY "Admins can delete votes"
  ON public.votes
  FOR DELETE
  TO authenticated
  USING (public.is_admin_user() OR auth.role() = 'service_role');

-- ============================================================================
-- End of Combined Migration
-- ============================================================================
