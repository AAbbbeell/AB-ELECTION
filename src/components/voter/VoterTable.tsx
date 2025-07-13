
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Check } from 'lucide-react';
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
  const [updatingVoter, setUpdatingVoter] = useState<string | null>(null);

  const handleStatusChange = async (voterId: string, newStatus: 'approved' | 'rejected') => {
    setUpdatingVoter(voterId);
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
    } finally {
      setUpdatingVoter(null);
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
              <TableCell>
                <div className="flex space-x-2">
                  {!voter.is_eligible && (
                    <Button
                      size="sm"
                      onClick={() => handleStatusChange(voter.matric_number, 'approved')}
                      disabled={updatingVoter === voter.matric_number}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      {updatingVoter === voter.matric_number ? 'Enabling...' : 'Enable'}
                    </Button>
                  )}
                  {voter.is_eligible && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleStatusChange(voter.matric_number, 'rejected')}
                      disabled={updatingVoter === voter.matric_number}
                    >
                      {updatingVoter === voter.matric_number ? 'Disabling...' : 'Disable'}
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
