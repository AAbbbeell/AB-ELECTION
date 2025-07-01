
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
