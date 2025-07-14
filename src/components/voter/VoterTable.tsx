
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface Student {
  id: string;
  matric_number: string;
  name: string;
  department: string;
  level: string;
  is_eligible: boolean;
<<<<<<< HEAD
<<<<<<< HEAD
  // has_voted removed
=======
>>>>>>> 74a9e1e169fffee74059e01a703ae113224aff7b
=======
>>>>>>> 74a9e1e169fffee74059e01a703ae113224aff7b
  registered_at: string;
}

interface VoterTableProps {
  voters: Student[];
  onStudentUpdated?: () => void;
}

export const VoterTable = ({ voters, onStudentUpdated }: VoterTableProps) => {
  const { toast } = useToast();

  const handleToggleEligibility = async (studentId: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('students')
        .update({ is_eligible: !currentStatus })
        .eq('id', studentId);

      if (error) throw error;

      toast({
        title: "Success",
        description: `Student eligibility ${!currentStatus ? 'enabled' : 'disabled'}`,
      });

      if (onStudentUpdated) {
        onStudentUpdated();
      }
    } catch (error) {
      console.error('Error updating student:', error);
      toast({
        title: "Error",
        description: "Failed to update student eligibility",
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
<<<<<<< HEAD
<<<<<<< HEAD
                {/* has_voted removed */}
                <span className="text-gray-400">No</span>
=======
=======
>>>>>>> 74a9e1e169fffee74059e01a703ae113224aff7b
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleToggleEligibility(voter.id, voter.is_eligible)}
                >
                  {voter.is_eligible ? 'Disable' : 'Enable'}
                </Button>
<<<<<<< HEAD
>>>>>>> 74a9e1e169fffee74059e01a703ae113224aff7b
=======
>>>>>>> 74a9e1e169fffee74059e01a703ae113224aff7b
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
