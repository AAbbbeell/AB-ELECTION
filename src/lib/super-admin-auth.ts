import { supabase } from '@/integrations/supabase/client';

const getSuperAdminAllowlist = () => {
  return (import.meta.env.VITE_SUPER_ADMIN_EMAILS || import.meta.env.VITE_RESULTS_ADMIN_EMAILS || '')
    .split(',')
    .map((value: string) => value.trim().toLowerCase())
    .filter(Boolean);
};

export const verifySuperAdminAccess = async (
  expectedEmail?: string,
): Promise<{ allowed: boolean; reason?: string }> => {
  const { data: { session } } = await supabase.auth.getSession();
  const sessionEmail = session?.user?.email?.trim().toLowerCase() || '';
  const normalizedExpectedEmail = expectedEmail?.trim().toLowerCase() || sessionEmail;
  const superAdminAllowlist = getSuperAdminAllowlist();

  if (!session || !sessionEmail || !superAdminAllowlist.includes(sessionEmail)) {
    return { allowed: false, reason: 'Your super admin session is missing or your email is not in the super admin allowlist.' };
  }

  if (normalizedExpectedEmail && normalizedExpectedEmail !== sessionEmail) {
    return { allowed: false, reason: 'The signed-in Auth email does not match the super admin email entered.' };
  }

  const { data: authUser, error: authUserError } = await supabase.auth.getUser();
  if (authUserError || authUser.user?.email?.trim().toLowerCase() !== sessionEmail) {
    return { allowed: false, reason: 'Supabase Auth could not verify the current super admin session.' };
  }

  const { data: isAllowed, error: adminTableError } = await supabase.rpc('is_admin_email_allowed', {
    target_email: sessionEmail,
  });

  if (adminTableError) {
    console.error('Super admin table verification error:', adminTableError);
    return { allowed: false, reason: 'Could not verify admin table membership.' };
  }

  if (!isAllowed) {
    return { allowed: false, reason: 'This email is not present in the admin table.' };
  }

  return { allowed: true };
};
