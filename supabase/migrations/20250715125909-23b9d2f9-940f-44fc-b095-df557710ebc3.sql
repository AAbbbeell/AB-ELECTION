-- Update RLS policies for votes table to allow public voting operations
-- since the app uses local storage authentication instead of Supabase auth

-- Drop existing restrictive policies
DROP POLICY IF EXISTS "Admins can view all votes" ON public.votes;
DROP POLICY IF EXISTS "Allow insert votes" ON public.votes;
DROP POLICY IF EXISTS "Allow update votes" ON public.votes;
DROP POLICY IF EXISTS "Allow delete votes" ON public.votes;

-- Create new public policies for voting operations
CREATE POLICY "Allow public vote insertion" 
  ON public.votes 
  FOR INSERT 
  WITH CHECK (true);

CREATE POLICY "Allow public vote viewing" 
  ON public.votes 
  FOR SELECT 
  USING (true);

CREATE POLICY "Allow public vote updates" 
  ON public.votes 
  FOR UPDATE 
  USING (true);

CREATE POLICY "Allow public vote deletion" 
  ON public.votes 
  FOR DELETE 
  USING (true);