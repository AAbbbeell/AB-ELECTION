import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Candidate } from '@/types/candidate';
import { useToast } from '@/hooks/use-toast';
import { TOAST_MESSAGES } from '@/constants';

export const useCandidates = () => {
  const { toast } = useToast();
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const loadCandidates = useCallback(async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('candidates')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Transform database records to match our Candidate type
      const transformedCandidates: Candidate[] = (data || []).map(record => ({
        id: record.id,
        name: record.name,
        studentId: record.student_id,
        position: record.position,
        department: record.department,
        manifesto: record.manifesto || '',
        status: record.status as 'approved' | 'pending' | 'rejected',
      }));

      setCandidates(transformedCandidates);
      setError(null);
    } catch (err) {
      const error = err instanceof Error ? err : new Error(TOAST_MESSAGES.ERROR.FETCH_FAILED);
      setError(error);
      console.error('Error loading candidates:', error);
      toast({
        title: 'Error',
        description: TOAST_MESSAGES.ERROR.FETCH_FAILED,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const updateCandidateStatus = useCallback(async (
    candidateId: string,
    newStatus: 'approved' | 'rejected'
  ) => {
    try {
      const { error } = await supabase
        .from('candidates')
        .update({ 
          status: newStatus,
          updated_at: new Date().toISOString(),
        })
        .eq('id', candidateId);

      if (error) throw error;

      toast({
        title: 'Status Updated',
        description: `Candidate has been ${newStatus}.`,
        variant: newStatus === 'approved' ? 'default' : 'destructive',
      });

      await loadCandidates();
    } catch (err) {
      console.error('Error updating candidate status:', err);
      toast({
        title: 'Error',
        description: TOAST_MESSAGES.ERROR.UPDATE_FAILED,
        variant: 'destructive',
      });
    }
  }, [loadCandidates, toast]);

  const deleteCandidate = useCallback(async (candidateId: string) => {
    try {
      const { error } = await supabase
        .from('candidates')
        .delete()
        .eq('id', candidateId);

      if (error) throw error;

      toast({
        title: 'Candidate Removed',
        description: TOAST_MESSAGES.SUCCESS.CANDIDATE_DELETED,
      });

      await loadCandidates();
    } catch (err) {
      console.error('Error deleting candidate:', err);
      toast({
        title: 'Error',
        description: TOAST_MESSAGES.ERROR.DELETE_FAILED,
        variant: 'destructive',
      });
    }
  }, [loadCandidates, toast]);

  const addCandidate = useCallback(async (
    candidate: Omit<Candidate, 'id'>
  ) => {
    try {
      const { error } = await supabase
        .from('candidates')
        .insert({
          name: candidate.name,
          student_id: candidate.studentId,
          position: candidate.position,
          department: candidate.department,
          manifesto: candidate.manifesto || null,
          status: candidate.status,
        });

      if (error) throw error;

      toast({
        title: 'Candidate Added',
        description: 'New candidate has been added successfully.',
      });

      await loadCandidates();
    } catch (err) {
      console.error('Error adding candidate:', err);
      toast({
        title: 'Error',
        description: 'Failed to create candidate.',
        variant: 'destructive',
      });
    }
  }, [loadCandidates, toast]);

  const updateCandidate = useCallback(async (
    candidateId: string,
    candidate: Omit<Candidate, 'id'>
  ) => {
    try {
      const { error } = await supabase
        .from('candidates')
        .update({
          name: candidate.name,
          student_id: candidate.studentId,
          position: candidate.position,
          department: candidate.department,
          manifesto: candidate.manifesto || null,
          status: candidate.status,
          updated_at: new Date().toISOString(),
        })
        .eq('id', candidateId);

      if (error) throw error;

      toast({
        title: 'Candidate Updated',
        description: 'Candidate details have been updated.',
      });

      await loadCandidates();
    } catch (err) {
      console.error('Error updating candidate:', err);
      toast({
        title: 'Error',
        description: TOAST_MESSAGES.ERROR.UPDATE_FAILED,
        variant: 'destructive',
      });
    }
  }, [loadCandidates, toast]);

  // Set up real-time subscription
  useEffect(() => {
    loadCandidates();

    const channel = supabase
      .channel('candidates-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'candidates' },
        () => {
          loadCandidates();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadCandidates]);

  return {
    candidates,
    isLoading,
    error,
    loadCandidates,
    addCandidate,
    updateCandidate,
    updateCandidateStatus,
    deleteCandidate,
    refetch: loadCandidates,
  };
};
