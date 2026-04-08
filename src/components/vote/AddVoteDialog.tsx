
import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Student {
  id: string;
  name: string;
  matric_number: string;
  department: string;
}

interface Candidate {
  id: string;
  name: string;
  position: string;
}

interface AddVoteDialogProps {
  onClose: () => void;
  onVoteAdded: () => void;
}

const AddVoteDialog = ({ onClose, onVoteAdded }: AddVoteDialogProps) => {
  const { toast } = useToast();
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [selectedPosition, setSelectedPosition] = useState('');
  const [selectedCandidateId, setSelectedCandidateId] = useState('');
  const [students, setStudents] = useState<Student[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [positions, setPositions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchStudents();
    fetchPositions();
  }, []);

  useEffect(() => {
    if (selectedPosition) {
      fetchCandidatesForPosition();
    }
  }, [selectedPosition]);

  const fetchStudents = async () => {
    try {
      const { data, error } = await supabase
        .from('students')
        .select('id, name, matric_number, department')
        .eq('is_eligible', true);

      if (error) throw error;
      setStudents(data || []);
    } catch (error) {
      console.error('Error fetching students:', error);
      toast({
        title: "Error",
        description: "Failed to load students",
        variant: "destructive"
      });
    }
  };

  const fetchCandidatesForPosition = async () => {
    try {
      const { data, error } = await supabase
        .from('candidates')
        .select('id, name, position')
        .eq('position', selectedPosition)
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

  const fetchPositions = async () => {
    try {
      const { data, error } = await supabase
        .from('candidates')
        .select('position')
        .eq('status', 'approved')
        .order('position');

      if (error) throw error;

      const uniquePositions = Array.from(new Set((data || []).map((c) => c.position))).filter(Boolean);
      setPositions(uniquePositions);
    } catch (error) {
      console.error('Error fetching positions:', error);
      toast({
        title: 'Error',
        description: 'Failed to load positions',
        variant: 'destructive'
      });
    }
  };

  const handleSave = async () => {
    if (!selectedStudentId || !selectedPosition || !selectedCandidateId) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    try {
      // Check if student already voted for this position
      const { data: existingVote, error: checkError } = await supabase
        .from('votes')
        .select('id')
        .eq('voter_id', selectedStudentId)
        .eq('position', selectedPosition)
        .single();

      if (checkError && checkError.code !== 'PGRST116') {
        throw checkError;
      }

      if (existingVote) {
        toast({
          title: "Error",
          description: "This student has already voted for this position",
          variant: "destructive"
        });
        setIsLoading(false);
        return;
      }

      const { error } = await supabase
        .from('votes')
        .insert({
          voter_id: selectedStudentId,
          candidate_id: selectedCandidateId,
          position: selectedPosition
        });

      if (error) throw error;

      // Vote has been recorded - no need to update students table

      toast({
        title: "Success",
        description: "Vote added successfully"
      });

      onVoteAdded();
    } catch (error) {
      console.error('Error adding vote:', error);
      toast({
        title: "Error",
        description: "Failed to add vote",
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
          <DialogTitle>Add Vote</DialogTitle>
          <DialogDescription>
            Manually add a vote for a student. This will be marked as an admin-created vote.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label htmlFor="student">Select Student</Label>
            <Select value={selectedStudentId} onValueChange={setSelectedStudentId}>
              <SelectTrigger>
                <SelectValue placeholder="Select a student" />
              </SelectTrigger>
              <SelectContent>
                {students.map((student) => (
                  <SelectItem key={student.id} value={student.id}>
                    {student.name} ({student.matric_number}) - {student.department}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="position">Select Position</Label>
            <Select value={selectedPosition} onValueChange={setSelectedPosition}>
              <SelectTrigger>
                <SelectValue placeholder="Select a position" />
              </SelectTrigger>
              <SelectContent>
                {positions.map((position) => (
                  <SelectItem key={position} value={position}>
                    {position}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="candidate">Select Candidate</Label>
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
              {isLoading ? 'Adding...' : 'Add Vote'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddVoteDialog;
