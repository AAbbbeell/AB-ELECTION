
-- Create candidates table
CREATE TABLE public.candidates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  student_id TEXT NOT NULL,
  position TEXT NOT NULL,
  department TEXT NOT NULL,
  manifesto TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('approved', 'pending', 'rejected')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS for candidates table
ALTER TABLE public.candidates ENABLE ROW LEVEL SECURITY;

-- Allow anonymous access for reading candidates (for voting)
CREATE POLICY "Anyone can view approved candidates" 
  ON public.candidates 
  FOR SELECT 
  USING (status = 'approved');

-- Allow anonymous access for all operations (since this is admin-managed)
CREATE POLICY "Allow all operations on candidates" 
  ON public.candidates 
  FOR ALL 
  USING (true)
  WITH CHECK (true);

-- Insert the existing mock candidates data
INSERT INTO public.candidates (name, student_id, position, department, manifesto, status) VALUES
  ('John Smith', 'CSC/23/1001', 'President', 'Computer Science', 'Digital transformation for all students', 'approved'),
  ('Sarah Johnson', 'ENG/23/2001', 'President', 'Engineering', 'Infrastructure and student welfare', 'approved'),
  ('Emily Davis', 'MED/23/3001', 'Vice President', 'Medicine', 'Health and wellness programs', 'pending'),
  ('Michael Brown', 'BUS/23/4001', 'Secretary', 'Business', 'Transparent communication systems', 'approved'),
  ('Lisa Chen', 'COM/23/5001', 'Secretary', 'Communications', 'Improved student communications', 'approved'),
  ('David Wilson', 'LAW/23/6001', 'Treasurer', 'Law', 'Financial accountability and transparency', 'approved');
