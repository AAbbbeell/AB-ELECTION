
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Check, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface Student {
  id: string;
  matric_number: string;
  name: string;
  department: string;
  level: string;
  is_eligible: boolean;
  has_voted: boolean;
  registered_at: string;
}

interface VoterTableProps {
  voters: Student[];
  onVoterUpdated: () => void;
}

export const VoterTable = ({ voters, onVoterUpdated }: VoterTableProps) => {
  const { toast } = useToast();

  const handleStatusChange = async (voterId: string, newStatus: 'approved' | 'rejected') => {
    try {
      const { error } = await supabase
        .from('students')
        .update({ 
          is_eligible: newStatus === 'approved',
          approved_at: newStatus === 'approved' ? new Date().toISOString() : null
        })
        .eq('matric_number', voterId);

      if (error) throw error;

      toast({
        title: "Status Updated",
        description: `Student has been ${newStatus}.`,
        variant: newStatus === 'approved' ? 'default' : 'destructive'
      });

      onVoterUpdated();
    } catch (error) {
      console.error('Error updating status:', error);
      toast({
        title: "Error",
        description: "Failed to update student status",
        variant: "destructive"
      });
    }
  };

  const handleDeleteStudent = async (matricNumber: string) => {
    if (!confirm('Are you sure you want to delete this student? This action cannot be undone.')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('students')
        .delete()
        .eq('matric_number', matricNumber);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Student deleted successfully"
      });

      onVoterUpdated();
    } catch (error) {
      console.error('Error deleting student:', error);
      toast({
        title: "Error",
        description: "Failed to delete student",
        variant: "destructive"
      });
    }
  };

  const getStatusBadge = (isEligible: boolean) => {
    return isEligible ? (
      <Badge className="bg-green-100 text-green-800">Eligible</Badge>
    ) : (
      <Badge variant="outline" className="text-red-600 border-red-600">Not Eligible</Badge>
    );
  };

  return (
    <div className="border rounded-md">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Student ID</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Department</TableHead>
            <TableHead>Level</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Voted</TableHead>
            <TableHead>Registered</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {voters.map((voter) => (
            <TableRow key={voter.id}>
              <TableCell className="font-medium">{voter.matric_number}</TableCell>
              <TableCell>{voter.name}</TableCell>
              <TableCell>{voter.department}</TableCell>
              <TableCell>{voter.level}</TableCell>
              <TableCell>{getStatusBadge(voter.is_eligible)}</TableCell>
              <TableCell>
                {voter.has_voted ? (
                  <Check className="h-4 w-4 text-green-600" />
                ) : (
                  <span className="text-gray-400">No</span>
                )}
              </TableCell>
              <TableCell>{new Date(voter.registered_at).toLocaleDateString()}</TableCell>
              <TableCell>
                <div className="flex space-x-2">
                  {!voter.is_eligible && (
                    <Button
                      size="sm"
                      onClick={() => handleStatusChange(voter.matric_number, 'approved')}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      Enable
                    </Button>
                  )}
                  {voter.is_eligible && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleStatusChange(voter.matric_number, 'rejected')}
                    >
                      Disable
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDeleteStudent(voter.matric_number)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
