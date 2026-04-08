import { createClient } from '@supabase/supabase-js';

const parseArgs = (argv) => {
  const options = {
    eligibleOnly: true,
    dryRun: false,
    limit: null,
    emails: [],
  };

  for (const arg of argv) {
    if (arg === '--all') options.eligibleOnly = false;
    if (arg === '--dry-run') options.dryRun = true;
    if (arg.startsWith('--limit=')) options.limit = Number.parseInt(arg.split('=')[1], 10);
    if (arg.startsWith('--emails=')) {
      options.emails = arg
        .split('=')[1]
        .split(',')
        .map((v) => v.trim().toLowerCase())
        .filter(Boolean);
    }
    if (arg === '--help') {
      console.log(`Usage:\n  npm run auth:bulk-invite -- [options]\n\nOptions:\n  --dry-run          Preview only, do not send invites\n  --all              Include non-eligible students too\n  --limit=N          Process only first N users\n  --emails=a,b,c     Invite only specific emails\n`);
      process.exit(0);
    }
  }

  return options;
};

const options = parseArgs(process.argv.slice(2));

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const REDIRECT_URL = process.env.AUTH_INVITE_REDIRECT_URL;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY || !REDIRECT_URL) {
  console.error('Missing env vars. Required: VITE_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, AUTH_INVITE_REDIRECT_URL');
  process.exit(1);
}

const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const run = async () => {
  let query = admin
    .from('students')
    .select('id, name, matric_number, email, is_eligible')
    .not('email', 'is', null)
    .order('matric_number', { ascending: true });

  if (options.eligibleOnly) {
    query = query.eq('is_eligible', true);
  }

  if (options.limit && Number.isInteger(options.limit) && options.limit > 0) {
    query = query.limit(options.limit);
  }

  const { data, error } = await query;
  if (error) throw error;

  const students = (data || [])
    .filter((s) => typeof s.email === 'string' && emailRegex.test(s.email))
    .filter((s) => options.emails.length === 0 || options.emails.includes(s.email.toLowerCase()));

  if (students.length === 0) {
    console.log('No students matched the selected filters.');
    return;
  }

  console.log(`Matched ${students.length} student(s).`);

  let invited = 0;
  let failed = 0;

  for (const student of students) {
    const email = student.email.toLowerCase();

    if (options.dryRun) {
      console.log(`[DRY-RUN] Would invite ${email} (${student.matric_number})`);
      continue;
    }

    const { error: inviteError } = await admin.auth.admin.inviteUserByEmail(email, {
      redirectTo: REDIRECT_URL,
      data: {
        full_name: student.name,
        matric_number: student.matric_number,
      },
    });

    if (inviteError) {
      failed += 1;
      console.error(`[FAILED] ${email} -> ${inviteError.message}`);
      continue;
    }

    invited += 1;
    console.log(`[INVITED] ${email}`);
  }

  console.log('--- Summary ---');
  console.log(`Invited: ${invited}`);
  console.log(`Failed: ${failed}`);
  if (!options.dryRun) {
    console.log(`Redirect URL used: ${REDIRECT_URL}`);
  }
};

run().catch((err) => {
  console.error('Bulk invite failed:', err.message || err);
  process.exit(1);
});
