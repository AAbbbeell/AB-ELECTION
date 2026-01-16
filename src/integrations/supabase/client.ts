
import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const SUPABASE_URL = "https://vojhacxlhymvlfxouyba.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_Rm_m-TV3EpZSPI3O4pHADw_5tIAVM_h";

// Import the supabase client like this:
// import { supabase } from "@/integrations/supabase/client";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);