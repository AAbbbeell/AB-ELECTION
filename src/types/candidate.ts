
export interface Candidate {
  id: string;
  name: string;
  studentId: string;
  position: string;
  department: string;
  manifesto: string;
  status: 'approved' | 'pending' | 'rejected';
}

export const CANDIDATE_POSITIONS = ['President', 'Vice President', 'General Secretary', 'Assistant General Secretary', 'Financial Secretary', 'Public Relations Officer', 'Director of Welfare', 'Director of Socials', 'Director of ICT', 'Director of Sports', 'Treasurer'] as const;

export type CandidatePosition = typeof CANDIDATE_POSITIONS[number];
123456