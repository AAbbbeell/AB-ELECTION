
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { User } from 'lucide-react';
import { Candidate } from '@/types/candidate';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import CandidateOverview from '@/components/candidate/CandidateOverview';
import AddCandidateDialog from '@/components/candidate/AddCandidateDialog';
import CandidateTable from '@/components/candidate/CandidateTable';

const CandidateManagement = () => {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load candidates from database
  useEffect(() => {
    loadCandidates();
  }, []);

  const loadCandidates = async () => {
    try {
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
        status: record.status as 'approved' | 'pending' | 'rejected'
      }));

      setCandidates(transformedCandidates);
    } catch (error) {
      console.error('Error loading candidates:', error);
      toast({
        title: "Error",
        description: "Failed to load candidates from database",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddCandidate = async (newCandidateData: Omit<Candidate, 'id' | 'status'>) => {
    try {
      const { error } = await supabase
        .from('candidates')
        .insert([{
          name: newCandidateData.name,
          student_id: newCandidateData.studentId,
          position: newCandidateData.position,
          department: newCandidateData.department,
          manifesto: newCandidateData.manifesto,
          status: 'approved' // Auto-approve admin added candidates
        }]);

      if (error) throw error;

      toast({
        title: "Candidate Added",
        description: "New candidate has been successfully added to the database."
      });

      // Reload candidates to reflect the new addition
      loadCandidates();
    } catch (error) {
      console.error('Error adding candidate:', error);
      toast({
        title: "Error",
        description: "Failed to add candidate to database",
        variant: "destructive"
      });
    }
  };

  const handleStatusChange = async (candidateId: string, newStatus: 'approved' | 'rejected') => {
    try {
      const { error } = await supabase
        .from('candidates')
        .update({ 
          status: newStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', candidateId);

      if (error) throw error;

      toast({
        title: "Status Updated",
        description: `Candidate has been ${newStatus} in the database.`,
        variant: newStatus === 'approved' ? 'default' : 'destructive'
      });

      // Reload candidates to reflect the status change
      loadCandidates();
    } catch (error) {
      console.error('Error updating candidate status:', error);
      toast({
        title: "Error",
        description: "Failed to update candidate status in database",
        variant: "destructive"
      });
    }
  };

  const handleDeleteCandidate = async (candidateId: string) => {
    try {
      const { error } = await supabase
        .from('candidates')
        .delete()
        .eq('id', candidateId);

      if (error) throw error;

      toast({
        title: "Candidate Removed",
        description: "Candidate has been removed from the database."
      });

      // Reload candidates to reflect the deletion
      loadCandidates();
    } catch (error) {
      console.error('Error deleting candidate:', error);
      toast({
        title: "Error",
        description: "Failed to delete candidate from database",
        variant: "destructive"
      });
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center">Loading candidates...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <CandidateOverview candidates={candidates} />

      {/* Main Management */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <User className="h-5 w-5" />
              <span>Candidate Management</span>
            </div>
            <AddCandidateDialog onAddCandidate={handleAddCandidate} />
          </CardTitle>
          <CardDescription>
            Manage candidates for all election positions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CandidateTable
            candidates={candidates}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            onStatusChange={handleStatusChange}
            onDeleteCandidate={handleDeleteCandidate}
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default CandidateManagement;
