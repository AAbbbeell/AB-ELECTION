import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Vote, Check, User, Users } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useStats } from '@/hooks/use-stats';
import { StatCard } from '@/components/ui/stat-card';
import ResultsView from '@/components/ResultsView';
import CandidateTable from '@/components/candidate/CandidateTable';
import AddCandidateDialog from '@/components/candidate/AddCandidateDialog';
import EditCandidateDialog from '@/components/candidate/EditCandidateDialog';
import { TOAST_MESSAGES } from '@/constants';
import { supabase } from '@/integrations/supabase/client';
import { verifySuperAdminAccess } from '@/lib/super-admin-auth';
import { Candidate } from '@/types/candidate';

type CandidateStatus = 'approved' | 'pending' | 'rejected';

const normalizeCandidateStatus = (status: string): CandidateStatus => {
  if (status === 'approved' || status === 'rejected') {
    return status;
  }

  return 'pending';
};

const ResultsAnalytics = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { stats, fetchStats } = useStats();
  const [isAuthorizing, setIsAuthorizing] = useState(true);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [isCandidatesLoading, setIsCandidatesLoading] = useState(false);
  const [candidateSearchTerm, setCandidateSearchTerm] = useState('');
  const [editingCandidate, setEditingCandidate] = useState<Candidate | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const loadCandidates = useCallback(async () => {
    try {
      setIsCandidatesLoading(true);
      const { data, error } = await supabase
        .from('candidates')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const transformedCandidates: Candidate[] = (data || []).map((record) => ({
        id: record.id,
        name: record.name,
        studentId: record.student_id,
        position: record.position,
        department: record.department,
        manifesto: record.manifesto || '',
        status: normalizeCandidateStatus(record.status),
      }));

      setCandidates(transformedCandidates);
    } catch (error) {
      console.error('Error loading candidates:', error);
      toast({
        title: 'Error',
        description: 'Failed to load candidates.',
        variant: 'destructive',
      });
    } finally {
      setIsCandidatesLoading(false);
    }
  }, [toast]);

  const handleAddCandidate = useCallback(async (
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

      await Promise.all([fetchStats(), loadCandidates()]);
    } catch (error) {
      console.error('Error adding candidate:', error);
      toast({
        title: 'Error',
        description: 'Failed to add candidate.',
        variant: 'destructive',
      });
    }
  }, [fetchStats, loadCandidates, toast]);

  const handleUpdateCandidate = useCallback(async (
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
      setIsEditDialogOpen(false);
      setEditingCandidate(null);
    } catch (error) {
      console.error('Error updating candidate:', error);
      toast({
        title: 'Error',
        description: 'Failed to update candidate.',
        variant: 'destructive',
      });
    }
  }, [loadCandidates, toast]);

  useEffect(() => {
    const runVerification = async () => {
      try {
        const { allowed } = await verifySuperAdminAccess();

        if (!allowed) {
          await supabase.auth.signOut();
          navigate('/results-login');
          return;
        }

        await Promise.all([fetchStats(), loadCandidates()]);
      } finally {
        setIsAuthorizing(false);
      }
    };

    runVerification();
  }, [navigate, fetchStats, loadCandidates]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
    toast({
      title: 'Logged Out',
      description: TOAST_MESSAGES.SUCCESS.LOGOUT,
    });
  };

  const handleBackToDashboard = () => {
    navigate('/admin-dashboard');
  };

  if (isAuthorizing) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Verifying admin access...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4 gap-4 flex-wrap">
            <div className="flex items-center space-x-3">
              <div>
                <h1 className="text-xl font-bold text-gray-900">Results & Analytics</h1>
                <p className="text-sm text-gray-500">Election insights and turnout metrics</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={handleBackToDashboard}>
                Back to Dashboard
              </Button>
              <Button onClick={handleLogout} variant="outline">
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          <StatCard title="Total Students" value={stats.totalVoters} icon={Users} />
          <StatCard
            title="Eligible Voters"
            value={stats.approvedVoters}
            icon={Check}
            iconColor="text-green-600"
            valueColor="text-green-600"
          />
          <StatCard
            title="Not Eligible"
            value={stats.pendingApproval}
            icon={User}
            iconColor="text-red-600"
            valueColor="text-red-600"
          />
          <StatCard
            title="Candidates"
            value={stats.totalCandidates}
            icon={User}
            iconColor="text-blue-600"
            valueColor="text-blue-600"
          />
          <StatCard
            title="Votes Cast"
            value={stats.totalVotes}
            icon={Vote}
            iconColor="text-purple-600"
            valueColor="text-purple-600"
          />
        </div>

        <Card>
          <CardContent className="p-6">
            <ResultsView />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-3 flex-wrap">
              <span>Candidates Table</span>
              <AddCandidateDialog onAddCandidate={handleAddCandidate} />
            </CardTitle>
            <CardDescription>
              Add new candidates or edit existing candidate details.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isCandidatesLoading ? (
              <div className="text-center text-gray-500 py-8">Loading candidates...</div>
            ) : (
              <>
                <CandidateTable
                  candidates={candidates}
                  searchTerm={candidateSearchTerm}
                  onSearchChange={setCandidateSearchTerm}
                  onEditCandidate={(candidate) => {
                    setEditingCandidate(candidate);
                    setIsEditDialogOpen(true);
                  }}
                />

                <EditCandidateDialog
                  candidate={editingCandidate}
                  isOpen={isEditDialogOpen}
                  onOpenChange={setIsEditDialogOpen}
                  onSave={handleUpdateCandidate}
                />
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ResultsAnalytics;
''