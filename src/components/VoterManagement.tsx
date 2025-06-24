
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Check, User } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const VoterManagement = () => {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [voters, setVoters] = useState([
    {
      id: 'CSC/23/4383',
      name: 'SOYAMA ABEL EMEKU',
      email: 'soyama@university.edu',
      department: 'Computer Science',
      status: 'approved',
      hasVoted: false,
      registrationDate: '2024-01-15'
    },
    {
      id: 'ENG/23/1001',
      name: 'John Smith',
      email: 'john@university.edu',
      department: 'Engineering',
      status: 'pending',
      hasVoted: false,
      registrationDate: '2024-01-16'
    },
    {
      id: 'MED/23/2001',
      name: 'Sarah Johnson',
      email: 'sarah@university.edu',
      department: 'Medicine',
      status: 'approved',
      hasVoted: true,
      registrationDate: '2024-01-14'
    },
    {
      id: 'LAW/23/3001',
      name: 'Michael Brown',
      email: 'michael@university.edu',
      department: 'Law',
      status: 'pending',
      hasVoted: false,
      registrationDate: '2024-01-17'
    },
    {
      id: 'BUS/23/4001',
      name: 'Emily Davis',
      email: 'emily@university.edu',
      department: 'Business',
      status: 'rejected',
      hasVoted: false,
      registrationDate: '2024-01-13'
    }
  ]);

  const handleStatusChange = (voterId: string, newStatus: 'approved' | 'rejected') => {
    setVoters(prev => prev.map(voter => 
      voter.id === voterId ? { ...voter, status: newStatus } : voter
    ));
    
    toast({
      title: "Status Updated",
      description: `Voter has been ${newStatus}.`,
      variant: newStatus === 'approved' ? 'default' : 'destructive'
    });
  };

  const filteredVoters = voters.filter(voter =>
    voter.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    voter.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    voter.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-green-100 text-green-800">Approved</Badge>;
      case 'pending':
        return <Badge variant="outline" className="text-yellow-600 border-yellow-600">Pending</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Rejected</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <User className="h-5 w-5" />
          <span>Voter Management</span>
        </CardTitle>
        <CardDescription>
          Manage student voter registrations and eligibility
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Search */}
          <div className="flex items-center space-x-2">
            <Input
              placeholder="Search by name, ID, or department..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
          </div>

          {/* Voters Table */}
          <div className="border rounded-md">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Voted</TableHead>
                  <TableHead>Registration Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredVoters.map((voter) => (
                  <TableRow key={voter.id}>
                    <TableCell className="font-medium">{voter.id}</TableCell>
                    <TableCell>{voter.name}</TableCell>
                    <TableCell>{voter.department}</TableCell>
                    <TableCell>{getStatusBadge(voter.status)}</TableCell>
                    <TableCell>
                      {voter.hasVoted ? (
                        <Check className="h-4 w-4 text-green-600" />
                      ) : (
                        <span className="text-gray-400">No</span>
                      )}
                    </TableCell>
                    <TableCell>{voter.registrationDate}</TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        {voter.status === 'pending' && (
                          <>
                            <Button
                              size="sm"
                              onClick={() => handleStatusChange(voter.id, 'approved')}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleStatusChange(voter.id, 'rejected')}
                            >
                              Reject
                            </Button>
                          </>
                        )}
                        {voter.status === 'rejected' && (
                          <Button
                            size="sm"
                            onClick={() => handleStatusChange(voter.id, 'approved')}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            Approve
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {filteredVoters.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No voters found matching your search criteria.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default VoterManagement;
