-- ============================================================================
-- AB ELECTION - Combined Database Migrations
-- Run this entire file to set up the complete database schema
-- ============================================================================

-- ============================================================================
-- MIGRATION 1: Initial Students Table (20250626113221)
-- ============================================================================

-- Create a table to store registered students
CREATE TABLE public.students (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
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

-- Add Row Level Security (RLS)
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;

-- Create policy that allows anyone to SELECT students (for login verification)
CREATE POLICY "Anyone can view students for login" 
  ON public.students 
  FOR SELECT 
  USING (true);

-- Create policy that allows authenticated users (admins) to INSERT students
CREATE POLICY "Authenticated users can register students" 
  ON public.students 
  FOR INSERT 
  TO authenticated
  WITH CHECK (true);

-- Create policy that allows authenticated users (admins) to UPDATE students
CREATE POLICY "Authenticated users can update students" 
  ON public.students 
  FOR UPDATE 
  TO authenticated
  USING (true);

-- Insert some sample registered students
INSERT INTO public.students (matric_number, name, department, level, email, is_eligible) VALUES
('CSC/23/4383', 'SOYAMA ABEL EMEKU', 'Computer Science', '300', 'soyama@university.edu', true),
('ENG/23/1001', 'John Smith', 'Engineering', '300', 'john@university.edu', true),
('MED/23/2001', 'Sarah Johnson', 'Medicine', '400', 'sarah@university.edu', false),
('LAW/23/3001', 'Michael Brown', 'Law', '200', 'michael@university.edu', false),
('BUS/23/4001', 'Emily Davis', 'Business', '300', 'emily@university.edu', true);

-- ============================================================================
-- MIGRATION 2: Update Students RLS Policies (20250627135310)
-- ============================================================================

-- Drop existing restrictive policies
DROP POLICY IF EXISTS "Authenticated users can register students" ON public.students;
DROP POLICY IF EXISTS "Authenticated users can update students" ON public.students;

-- Create more permissive policies that allow anonymous access
-- This is acceptable since this appears to be a simple election system without user authentication

CREATE POLICY "Anyone can register students" 
  ON public.students 
  FOR INSERT 
  WITH CHECK (true);

CREATE POLICY "Anyone can update students" 
  ON public.students 
  FOR UPDATE 
  USING (true);

CREATE POLICY "Anyone can delete students" 
  ON public.students 
  FOR DELETE 
  USING (true);

-- ============================================================================
-- MIGRATION 3: Candidates Table (20250629121221)
-- ============================================================================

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

-- ============================================================================
-- MIGRATION 4: Votes Table (20250701023408)
-- ============================================================================

-- Create a votes table to track individual votes
CREATE TABLE public.votes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  voter_id UUID REFERENCES public.students(id) ON DELETE CASCADE NOT NULL,
  candidate_id UUID REFERENCES public.candidates(id) ON DELETE CASCADE NOT NULL,
  position TEXT NOT NULL,
  voted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_by UUID DEFAULT NULL, -- for admin edits
  UNIQUE(voter_id, position) -- ensure one vote per position per voter
);

-- Enable Row Level Security
ALTER TABLE public.votes ENABLE ROW LEVEL SECURITY;

-- Create policies for votes table
CREATE POLICY "Admins can view all votes" 
  ON public.votes 
  FOR SELECT 
  TO authenticated
  USING (true); -- In a real app, you'd check for admin role

CREATE POLICY "Allow insert votes" 
  ON public.votes 
  FOR INSERT 
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow update votes" 
  ON public.votes 
  FOR UPDATE 
  TO authenticated
  USING (true);

CREATE POLICY "Allow delete votes" 
  ON public.votes 
  FOR DELETE 
  TO authenticated
  USING (true);

-- Add indexes for better performance
CREATE INDEX idx_votes_voter_id ON public.votes(voter_id);
CREATE INDEX idx_votes_candidate_id ON public.votes(candidate_id);
CREATE INDEX idx_votes_position ON public.votes(position);

-- ============================================================================
-- MIGRATION 5: Update Votes RLS Policies (20250715125909)
-- ============================================================================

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

-- ============================================================================
-- End of Combined Migrations
-- ============================================================================
