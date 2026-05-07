import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Candidate, CANDIDATE_POSITIONS } from '@/types/candidate';

interface EditCandidateDialogProps {
  candidate: Candidate | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (candidateId: string, candidate: Omit<Candidate, 'id'>) => void;
}

const emptyForm = {
  name: '',
  studentId: '',
  position: '',
  department: '',
  manifesto: '',
  status: 'pending' as Candidate['status'],
};

const EditCandidateDialog = ({
  candidate,
  isOpen,
  onOpenChange,
  onSave,
}: EditCandidateDialogProps) => {
  const { toast } = useToast();
  const [formState, setFormState] = useState(emptyForm);

  useEffect(() => {
    if (candidate) {
      setFormState({
        name: candidate.name,
        studentId: candidate.studentId,
        position: candidate.position,
        department: candidate.department,
        manifesto: candidate.manifesto || '',
        status: candidate.status,
      });
      return;
    }

    setFormState(emptyForm);
  }, [candidate, isOpen]);

  const handleSave = () => {
    if (!candidate) {
      return;
    }

    if (!formState.name || !formState.studentId || !formState.position || !formState.department) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields.',
        variant: 'destructive',
      });
      return;
    }

    onSave(candidate.id, {
      name: formState.name,
      studentId: formState.studentId,
      position: formState.position,
      department: formState.department,
      manifesto: formState.manifesto,
      status: formState.status,
    });

    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Candidate</DialogTitle>
          <DialogDescription>
            Update the selected candidate information.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="edit-name">Full Name</Label>
            <Input
              id="edit-name"
              value={formState.name}
              onChange={(e) => setFormState((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="Enter candidate's full name"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="edit-student-id">Student ID</Label>
            <Input
              id="edit-student-id"
              value={formState.studentId}
              onChange={(e) => setFormState((prev) => ({ ...prev, studentId: e.target.value }))}
              placeholder="CSC/23/0000"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="edit-position">Position</Label>
            <Select
              value={formState.position}
              onValueChange={(value) => setFormState((prev) => ({ ...prev, position: value }))}
            >
              <SelectTrigger id="edit-position">
                <SelectValue placeholder="Select position" />
              </SelectTrigger>
              <SelectContent>
                {CANDIDATE_POSITIONS.map((position) => (
                  <SelectItem key={position} value={position}>
                    {position}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="edit-department">Department</Label>
            <Input
              id="edit-department"
              value={formState.department}
              onChange={(e) => setFormState((prev) => ({ ...prev, department: e.target.value }))}
              placeholder="Computer Science"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="edit-manifesto">Manifesto</Label>
            <Textarea
              id="edit-manifesto"
              value={formState.manifesto}
              onChange={(e) => setFormState((prev) => ({ ...prev, manifesto: e.target.value }))}
              placeholder="Candidate's manifesto and goals"
              rows={3}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="edit-status">Status</Label>
            <Select
              value={formState.status}
              onValueChange={(value: Candidate['status']) => setFormState((prev) => ({ ...prev, status: value }))}
            >
              <SelectTrigger id="edit-status">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex justify-end space-x-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save Changes</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditCandidateDialog;
122335633442