
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Candidate, CANDIDATE_POSITIONS } from '@/types/candidate';

interface AddCandidateDialogProps {
  onAddCandidate: (candidate: Omit<Candidate, 'id'>) => void;
}

const AddCandidateDialog = ({ onAddCandidate }: AddCandidateDialogProps) => {
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [newCandidate, setNewCandidate] = useState({
    name: '',
    studentId: '',
    position: '',
    department: '',
    manifesto: '',
    status: 'pending' as Candidate['status'],
  });

  const handleAddCandidate = () => {
    if (!newCandidate.name || !newCandidate.studentId || !newCandidate.position || !newCandidate.department) {
      toast({
        title: "Error",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    onAddCandidate(newCandidate);
    setNewCandidate({
      name: '',
      studentId: '',
      position: '',
      department: '',
      manifesto: '',
      status: 'pending',
    });
    setIsOpen(false);

    toast({
      title: "Candidate Added",
      description: "New candidate has been successfully added."
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Plus className="h-4 w-4 mr-2" />
          Add Candidate
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add New Candidate</DialogTitle>
          <DialogDescription>
            Enter the candidate's information to add them to the election.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Full Name</Label>
            <Input
              id="name"
              value={newCandidate.name}
              onChange={(e) => setNewCandidate(prev => ({ ...prev, name: e.target.value }))}
              placeholder="Enter candidate's full name"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="studentId">Student ID</Label>
            <Input
              id="studentId"
              value={newCandidate.studentId}
              onChange={(e) => setNewCandidate(prev => ({ ...prev, studentId: e.target.value }))}
              placeholder="CSC/23/0000"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="position">Position</Label>
            <Select onValueChange={(value) => setNewCandidate(prev => ({ ...prev, position: value }))}>
              <SelectTrigger>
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
            <Label htmlFor="department">Department</Label>
            <Input
              id="department"
              value={newCandidate.department}
              onChange={(e) => setNewCandidate(prev => ({ ...prev, department: e.target.value }))}
              placeholder="Computer Science"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="manifesto">Manifesto</Label>
            <Textarea
              id="manifesto"
              value={newCandidate.manifesto}
              onChange={(e) => setNewCandidate(prev => ({ ...prev, manifesto: e.target.value }))}
              placeholder="Candidate's manifesto and goals"
              rows={3}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="status">Status</Label>
            <Select
              value={newCandidate.status}
              onValueChange={(value: Candidate['status']) => setNewCandidate(prev => ({ ...prev, status: value }))}
            >
              <SelectTrigger id="status">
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
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleAddCandidate}>
            Add Candidate
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddCandidateDialog;
12334645