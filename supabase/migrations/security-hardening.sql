-- ============================================================================
-- AB ELECTION - Security Hardening Migration
-- Apply this after combined-migrations.sql
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. Enforce unique, lowercase emails on students
--    Prevents duplicate-email bugs and RLS bypasses
-- ---------------------------------------------------------------------------

-- Convert empty-string emails to NULL, then normalise to lowercase
UPDATE public.students SET email = NULL WHERE email = '';
UPDATE public.students SET email = lower(email) WHERE email IS NOT NULL;

-- Add unique constraint (NULLs are excluded from uniqueness checks)
ALTER TABLE public.students
  ADD CONSTRAINT students_email_unique UNIQUE (email);

-- Enforce lowercase on future inserts/updates
ALTER TABLE public.students
  ADD CONSTRAINT students_email_lowercase
  CHECK (email = lower(email));

-- ---------------------------------------------------------------------------
-- 2. Audit log table — tracks all admin actions
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_email TEXT NOT NULL,
  action      TEXT NOT NULL,          -- 'INSERT' | 'UPDATE' | 'DELETE'
  entity_type TEXT NOT NULL,          -- 'candidate' | 'student' | 'vote'
  entity_id   TEXT,
  old_data    JSONB,
  new_data    JSONB,
  created_at  TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Only admins can read audit logs; nobody can delete them via client
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can read audit logs"
  ON public.audit_logs
  FOR SELECT
  TO authenticated
  USING (public.is_admin_user());

-- No INSERT policy — rows are inserted only via SECURITY DEFINER triggers

-- ---------------------------------------------------------------------------
-- 3. Trigger: log candidate status changes (approve / reject / edit)
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.log_candidate_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.audit_logs (admin_email, action, entity_type, entity_id, old_data, new_data)
  VALUES (
    coalesce(auth.jwt() ->> 'email', 'system'),
    TG_OP,
    'candidate',
    coalesce(NEW.id::text, OLD.id::text),
    CASE WHEN TG_OP = 'DELETE' OR TG_OP = 'UPDATE' THEN to_jsonb(OLD) ELSE NULL END,
    CASE WHEN TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN to_jsonb(NEW) ELSE NULL END
  );
  RETURN coalesce(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS trg_audit_candidates ON public.candidates;
CREATE TRIGGER trg_audit_candidates
  AFTER INSERT OR UPDATE OR DELETE ON public.candidates
  FOR EACH ROW EXECUTE FUNCTION public.log_candidate_change();

-- ---------------------------------------------------------------------------
-- 4. Trigger: log student eligibility changes
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.log_student_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Only log eligibility changes (not trivial column updates)
  IF TG_OP = 'UPDATE' AND OLD.is_eligible IS DISTINCT FROM NEW.is_eligible THEN
    INSERT INTO public.audit_logs (admin_email, action, entity_type, entity_id, old_data, new_data)
    VALUES (
      coalesce(auth.jwt() ->> 'email', 'system'),
      'UPDATE',
      'student',
      NEW.id::text,
      jsonb_build_object('is_eligible', OLD.is_eligible),
      jsonb_build_object('is_eligible', NEW.is_eligible)
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_audit_students ON public.students;
CREATE TRIGGER trg_audit_students
  AFTER UPDATE ON public.students
  FOR EACH ROW EXECUTE FUNCTION public.log_student_change();
