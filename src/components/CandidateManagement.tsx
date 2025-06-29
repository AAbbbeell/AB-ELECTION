
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { User } from 'lucide-react';
import { Candidate } from '@/types/candidate';
import { mockCandidates } from '@/data/mockCandidates';
import CandidateOverview from '@/components/candidate/CandidateOverview';
import AddCandidateDialog from '@/components/candidate/AddCandidateDialog';
import CandidateTable from '@/components/candidate/CandidateTable';

const CandidateManagement = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load initial candidate data
  useEffect(() => {
    loadCandidates();
  }, []);

  const loadCandidates = () => {
    setCandidates(mockCandidates);
    setIsLoading(false);
  };

  const handleAddCandidate = (newCandidateData: Omit<Candidate, 'id' | 'status'>) => {
    const candidate: Candidate = {
      id: Date.now(), // Simple ID generation
      ...newCandidateData,
      status: 'approved'
    };

    setCandidates(prev => [...prev, candidate]);
  };

  const handleStatusChange = (candidateId: number, newStatus: 'approved' | 'rejected') => {
    setCandidates(prev => prev.map(candidate => 
      candidate.id === candidateId ? { ...candidate, status: newStatus } : candidate
    ));
  };

  const handleDeleteCandidate = (candidateId: number) => {
    setCandidates(prev => prev.filter(candidate => candidate.id !== candidateId));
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
