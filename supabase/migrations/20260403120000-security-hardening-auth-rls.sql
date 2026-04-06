-- Security hardening migration
-- 1) Remove anonymous write/read policies
-- 2) Enforce authenticated access with role-aware RLS
-- 3) Tie student voting activity to authenticated identity

-- ---------------------------------------------------------------------------
-- Admin role model
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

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

-- ---------------------------------------------------------------------------
-- Students policies
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admins can view all students" ON public.students;
DROP POLICY IF EXISTS "Students can view own profile" ON public.students;
DROP POLICY IF EXISTS "Admins can insert students" ON public.students;
DROP POLICY IF EXISTS "Admins can update students" ON public.students;
DROP POLICY IF EXISTS "Admins can delete students" ON public.students;
DROP POLICY IF EXISTS "Anyone can view students for login" ON public.students;
DROP POLICY IF EXISTS "Anyone can register students" ON public.students;
DROP POLICY IF EXISTS "Anyone can update students" ON public.students;
DROP POLICY IF EXISTS "Anyone can delete students" ON public.students;
DROP POLICY IF EXISTS "Authenticated users can register students" ON public.students;
DROP POLICY IF EXISTS "Authenticated users can update students" ON public.students;

CREATE POLICY "Admins can view all students"
  ON public.students
  FOR SELECT
  TO authenticated
  USING (public.is_admin_user() OR auth.role() = 'service_role');

CREATE POLICY "Students can view own profile"
  ON public.students
  FOR SELECT
  TO authenticated
  USING (
    lower(coalesce(email, '')) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );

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

-- ---------------------------------------------------------------------------
-- Candidates policies
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Authenticated users can view approved candidates" ON public.candidates;
DROP POLICY IF EXISTS "Admins can manage candidates" ON public.candidates;
DROP POLICY IF EXISTS "Anyone can view approved candidates" ON public.candidates;
DROP POLICY IF EXISTS "Allow all operations on candidates" ON public.candidates;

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

-- ---------------------------------------------------------------------------
-- Votes policies
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admins can view all votes" ON public.votes;
DROP POLICY IF EXISTS "Students can view own votes" ON public.votes;
DROP POLICY IF EXISTS "Students can insert own eligible votes" ON public.votes;
DROP POLICY IF EXISTS "Admins can update votes" ON public.votes;
DROP POLICY IF EXISTS "Admins can delete votes" ON public.votes;
DROP POLICY IF EXISTS "Allow public vote insertion" ON public.votes;
DROP POLICY IF EXISTS "Allow public vote viewing" ON public.votes;
DROP POLICY IF EXISTS "Allow public vote updates" ON public.votes;
DROP POLICY IF EXISTS "Allow public vote deletion" ON public.votes;
DROP POLICY IF EXISTS "Admins can view all votes" ON public.votes;
DROP POLICY IF EXISTS "Allow insert votes" ON public.votes;
DROP POLICY IF EXISTS "Allow update votes" ON public.votes;
DROP POLICY IF EXISTS "Allow delete votes" ON public.votes;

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

-- Keep student.has_voted in sync for quick dashboard reads.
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
