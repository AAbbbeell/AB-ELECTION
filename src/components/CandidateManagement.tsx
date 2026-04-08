
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { User } from 'lucide-react';
import { useCandidates } from '@/hooks/use-candidates';
import CandidateOverview from '@/components/candidate/CandidateOverview';
import CandidateTable from '@/components/candidate/CandidateTable';
import AddCandidateDialog from '@/components/candidate/AddCandidateDialog';
import EditCandidateDialog from '@/components/candidate/EditCandidateDialog';
import { Candidate } from '@/types/candidate';

const CandidateManagement = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [editingCandidate, setEditingCandidate] = useState<Candidate | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const { candidates, isLoading, addCandidate, updateCandidate } = useCandidates();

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
            <AddCandidateDialog onAddCandidate={addCandidate} />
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
            onEditCandidate={(candidate) => {
              setEditingCandidate(candidate);
              setIsEditDialogOpen(true);
            }}
          />

          <EditCandidateDialog
            candidate={editingCandidate}
            isOpen={isEditDialogOpen}
            onOpenChange={setIsEditDialogOpen}
            onSave={updateCandidate}
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default CandidateManagement;
