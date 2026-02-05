import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { DashboardStats } from '@/types';

export const useStats = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalVoters: 0,
    approvedVoters: 0,
    pendingApproval: 0,
    totalCandidates: 0,
    totalVotes: 0,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchStats = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Fetch all data in parallel
      const [
        { data: students, error: studentsError },
        { data: candidates, error: candidatesError },
        { data: votes, error: votesError },
      ] = await Promise.all([
        supabase.from('students').select('is_eligible'),
        supabase.from('candidates').select('id'),
        supabase.from('votes').select('id'),
      ]);

      if (studentsError) throw studentsError;
      if (candidatesError) throw candidatesError;
      if (votesError) throw votesError;

      const totalVoters = students?.length || 0;
      const approvedVoters = students?.filter(s => s.is_eligible).length || 0;
      const pendingApproval = totalVoters - approvedVoters;
      const totalCandidates = candidates?.length || 0;
      const totalVotes = votes?.length || 0;

      setStats({
        totalVoters,
        approvedVoters,
        pendingApproval,
        totalCandidates,
        totalVotes,
      });
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to fetch stats');
      setError(error);
      console.error('Error fetching stats:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { stats, isLoading, error, fetchStats, refetch: fetchStats };
};
