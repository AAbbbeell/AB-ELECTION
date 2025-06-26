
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
