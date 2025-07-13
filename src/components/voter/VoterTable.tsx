
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Check } from 'lucide-react';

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
}

export const VoterTable = ({ voters }: VoterTableProps) => {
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
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
