
import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Vote {
  id: string;
  voter_id: string;
  candidate_id: string;
  position: string;
  voted_at: string;
  created_by: string | null;
  voter_name: string;
  voter_matric: string;
  candidate_name: string;
}

interface Candidate {
  id: string;
  name: string;
  position: string;
}

interface EditVoteDialogProps {
  vote: Vote;
  onClose: () => void;
  onVoteUpdated: () => void;
}

const EditVoteDialog = ({ vote, onClose, onVoteUpdated }: EditVoteDialogProps) => {
  const { toast } = useToast();
  const [selectedCandidateId, setSelectedCandidateId] = useState(vote.candidate_id);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchCandidatesForPosition();
  }, []);

  const fetchCandidatesForPosition = async () => {
    try {
      const { data, error } = await supabase
        .from('candidates')
        .select('id, name, position')
        .eq('position', vote.position)
        .eq('status', 'approved');

      if (error) throw error;
      setCandidates(data || []);
    } catch (error) {
      console.error('Error fetching candidates:', error);
      toast({
        title: "Error",
        description: "Failed to load candidates",
        variant: "destructive"
      });
    }
  };

  const handleSave = async () => {
    if (!selectedCandidateId) {
      toast({
        title: "Error",
        description: "Please select a candidate",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('votes')
        .update({
          candidate_id: selectedCandidateId,
          created_by: 'admin' // In a real app, this would be the actual admin user ID
        })
        .eq('id', vote.id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Vote updated successfully"
      });

      onVoteUpdated();
    } catch (error) {
      console.error('Error updating vote:', error);
      toast({
        title: "Error",
        description: "Failed to update vote",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Vote</DialogTitle>
          <DialogDescription>
            Modify the vote for {vote.voter_name} ({vote.voter_matric}) in the {vote.position} position.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label htmlFor="candidate">Select New Candidate</Label>
            <Select value={selectedCandidateId} onValueChange={setSelectedCandidateId}>
              <SelectTrigger>
                <SelectValue placeholder="Select a candidate" />
              </SelectTrigger>
              <SelectContent>
                {candidates.map((candidate) => (
                  <SelectItem key={candidate.id} value={candidate.id}>
                    {candidate.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isLoading}>
              {isLoading ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditVoteDialog;
