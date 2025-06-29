
export interface Candidate {
  id: number;
  name: string;
  studentId: string;
  position: string;
  department: string;
  manifesto: string;
  status: 'approved' | 'pending' | 'rejected';
}

export const CANDIDATE_POSITIONS = ['President', 'Vice President', 'Secretary', 'Treasurer'] as const;

export type CandidatePosition = typeof CANDIDATE_POSITIONS[number];
