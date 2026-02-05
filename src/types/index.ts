// Shared TypeScript interfaces and types

export interface Student {
  id: string;
  matric_number: string;
  name: string;
  department: string;
  level: string;
  email?: string;
  is_eligible: boolean;
  registered_at: string;
}

export interface DashboardStats {
  totalVoters: number;
  approvedVoters: number;
  pendingApproval: number;
  totalCandidates: number;
  totalVotes: number;
}

export interface VoteResult {
  candidate_id: string;
  candidate_name: string;
  position: string;
  department: string;
  vote_count: number;
  percentage: number;
}

export interface OverallStats {
  totalVoters: number;
  totalVotes: number;
  turnoutPercentage: number;
  positionStats: { [key: string]: number };
}
