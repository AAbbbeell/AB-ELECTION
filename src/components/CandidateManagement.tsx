
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { User, Plus, Edit, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Candidate {
  id: number;
  name: string;
  studentId: string;
  position: string;
  department: string;
  manifesto: string;
  status: 'approved' | 'pending' | 'rejected';
}

const CandidateManagement = () => {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [newCandidate, setNewCandidate] = useState({
    name: '',
    studentId: '',
    position: '',
    department: '',
    manifesto: ''
  });

  const positions = ['President', 'Vice President', 'Secretary', 'Treasurer'];

  // Load initial candidate data
  useEffect(() => {
    loadCandidates();
  }, []);

  const loadCandidates = () => {
    // Mock data for now - you can integrate with Supabase later
    const mockCandidates: Candidate[] = [
      {
        id: 1,
        name: 'John Smith',
        studentId: 'CSC/23/1001',
        position: 'President',
        department: 'Computer Science',
        manifesto: 'Digital transformation for all students',
        status: 'approved'
      },
      {
        id: 2,
        name: 'Sarah Johnson',
        studentId: 'ENG/23/2001',
        position: 'President',
        department: 'Engineering',
        manifesto: 'Infrastructure and student welfare',
        status: 'approved'
      },
      {
        id: 3,
        name: 'Emily Davis',
        studentId: 'MED/23/3001',
        position: 'Vice President',
        department: 'Medicine',
        manifesto: 'Health and wellness programs',
        status: 'pending'
      },
      {
        id: 4,
        name: 'Michael Brown',
        studentId: 'BUS/23/4001',
        position: 'Secretary',
        department: 'Business',
        manifesto: 'Transparent communication systems',
        status: 'approved'
      },
      {
        id: 5,
        name: 'Lisa Chen',
        studentId: 'COM/23/5001',
        position: 'Secretary',
        department: 'Communications',
        manifesto: 'Improved student communications',
        status: 'approved'
      },
      {
        id: 6,
        name: 'David Wilson',
        studentId: 'LAW/23/6001',
        position: 'Treasurer',
        department: 'Law',
        manifesto: 'Financial accountability and transparency',
        status: 'approved'
      }
    ];
    
    setCandidates(mockCandidates);
    setIsLoading(false);
  };

  const handleAddCandidate = () => {
    if (!newCandidate.name || !newCandidate.studentId || !newCandidate.position || !newCandidate.department) {
      toast({
        title: "Error",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    const candidate: Candidate = {
      id: Date.now(), // Simple ID generation
      ...newCandidate,
      status: 'approved'
    };

    setCandidates(prev => [...prev, candidate]);
    setNewCandidate({
      name: '',
      studentId: '',
      position: '',
      department: '',
      manifesto: ''
    });
    setIsAddDialogOpen(false);

    toast({
      title: "Candidate Added",
      description: "New candidate has been successfully added."
    });
  };

  const handleStatusChange = (candidateId: number, newStatus: 'approved' | 'rejected') => {
    setCandidates(prev => prev.map(candidate => 
      candidate.id === candidateId ? { ...candidate, status: newStatus } : candidate
    ));
    
    toast({
      title: "Status Updated",
      description: `Candidate has been ${newStatus}.`,
      variant: newStatus === 'approved' ? 'default' : 'destructive'
    });
  };

  const handleDeleteCandidate = (candidateId: number) => {
    setCandidates(prev => prev.filter(candidate => candidate.id !== candidateId));
    
    toast({
      title: "Candidate Removed",
      description: "Candidate has been removed from the election."
    });
  };

  const filteredCandidates = candidates.filter(candidate =>
    candidate.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    candidate.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    candidate.position.toLowerCase().includes(searchTerm.toLowerCase()) ||
    candidate.department.toLowerCase().includes(searchTerm.toLowerCase())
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

  const getCandidatesByPosition = () => {
    const grouped = positions.reduce((acc, position) => {
      acc[position] = filteredCandidates.filter(c => c.position === position && c.status === 'approved');
      return acc;
    }, {} as Record<string, Candidate[]>);
    return grouped;
  };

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
      {/* Overview by Position */}
      <Card>
        <CardHeader>
          <CardTitle>Candidates Overview</CardTitle>
          <CardDescription>Quick view of approved candidates by position</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {positions.map(position => {
              const positionCandidates = getCandidatesByPosition()[position] || [];
              return (
                <div key={position} className="border rounded-lg p-4">
                  <h3 className="font-semibold text-sm text-gray-700">{position}</h3>
                  <p className="text-2xl font-bold text-blue-600">{positionCandidates.length}</p>
                  <p className="text-xs text-gray-500">Approved Candidates</p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Main Management */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <User className="h-5 w-5" />
              <span>Candidate Management</span>
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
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
                        {positions.map((position) => (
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
                </div>
                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleAddCandidate}>
                    Add Candidate
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </CardTitle>
          <CardDescription>
            Manage candidates for all election positions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Search */}
            <div className="flex items-center space-x-2">
              <Input
                placeholder="Search candidates..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
            </div>

            {/* Candidates Table */}
            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Student ID</TableHead>
                    <TableHead>Position</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCandidates.map((candidate) => (
                    <TableRow key={candidate.id}>
                      <TableCell className="font-medium">{candidate.name}</TableCell>
                      <TableCell>{candidate.studentId}</TableCell>
                      <TableCell>{candidate.position}</TableCell>
                      <TableCell>{candidate.department}</TableCell>
                      <TableCell>{getStatusBadge(candidate.status)}</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          {candidate.status === 'pending' && (
                            <>
                              <Button
                                size="sm"
                                onClick={() => handleStatusChange(candidate.id, 'approved')}
                                className="bg-green-600 hover:bg-green-700"
                              >
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleStatusChange(candidate.id, 'rejected')}
                              >
                                Reject
                              </Button>
                            </>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDeleteCandidate(candidate.id)}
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

            {filteredCandidates.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                No candidates found matching your search criteria.
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CandidateManagement;
