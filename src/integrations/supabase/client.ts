
import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const SUPABASE_URL = "https://gygvvuytddzukszpugwm.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd5Z3Z2dXl0ZGR6dWtzenB1Z3dtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTAyNTkwODcsImV4cCI6MjA2NTgzNTA4N30.VjGjsOSRYLCXiyk3UnUkCb_GqDPyqUzF0DG8LrwevaI";

// Import the supabase client like this:
// import { supabase } from "@/integrations/supabase/client";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);