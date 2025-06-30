
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Check, User, Plus, Trash2, Upload } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

const VoterManagement = () => {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [voters, setVoters] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isBulkDialogOpen, setIsBulkDialogOpen] = useState(false);
  const [bulkStudentData, setBulkStudentData] = useState('');
  const [newStudent, setNewStudent] = useState({
    matric_number: '',
    name: '',
    department: '',
    level: '',
    email: ''
  });

  useEffect(() => {
    fetchVoters();
  }, []);

  const fetchVoters = async () => {
    try {
      const { data, error } = await supabase
        .from('students')
        .select('*')
        .order('registered_at', { ascending: false });

      if (error) throw error;
      setVoters(data || []);
    } catch (error) {
      console.error('Error fetching voters:', error);
      toast({
        title: "Error",
        description: "Failed to load voters",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterStudent = async () => {
    if (!newStudent.matric_number || !newStudent.name || !newStudent.department || !newStudent.level) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    try {
      const { error } = await supabase
        .from('students')
        .insert([{
          matric_number: newStudent.matric_number.toUpperCase(),
          name: newStudent.name,
          department: newStudent.department,
          level: newStudent.level,
          email: newStudent.email || null,
          is_eligible: true // Auto-approve admin registered students
        }]);

      if (error) {
        if (error.code === '23505') {
          toast({
            title: "Error",
            description: "A student with this matric number already exists",
            variant: "destructive"
          });
          return;
        }
        throw error;
      }

      toast({
        title: "Success",
        description: "Student registered successfully"
      });

      setNewStudent({
        matric_number: '',
        name: '',
        department: '',
        level: '',
        email: ''
      });
      setIsDialogOpen(false);
      fetchVoters();
    } catch (error) {
      console.error('Error registering student:', error);
      toast({
        title: "Error",
        description: "Failed to register student",
        variant: "destructive"
      });
    }
  };

  const handleBulkImport = async () => {
    if (!bulkStudentData.trim()) {
      toast({
        title: "Error",
        description: "Please enter student data",
        variant: "destructive"
      });
      return;
    }

    try {
      // Parse the bulk data - expecting format: "MATRIC_NUMBER, Name, Department, Level"
      const lines = bulkStudentData.trim().split('\n');
      const studentsToInsert = [];
      const errors = [];

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        const parts = line.split(',').map(part => part.trim());
        
        if (parts.length < 4) {
          errors.push(`Line ${i + 1}: Invalid format - expected "MATRIC_NUMBER, Name, Department, Level"`);
          continue;
        }

        const [matric_number, name, department, level, email] = parts;
        
        if (!matric_number || !name || !department || !level) {
          errors.push(`Line ${i + 1}: Missing required fields`);
          continue;
        }

        studentsToInsert.push({
          matric_number: matric_number.toUpperCase(),
          name,
          department,
          level,
          email: email || null,
          is_eligible: true // Auto-approve bulk imported students
        });
      }

      if (errors.length > 0) {
        toast({
          title: "Import Errors",
          description: `${errors.length} lines had errors. Check the format.`,
          variant: "destructive"
        });
        return;
      }

      if (studentsToInsert.length === 0) {
        toast({
          title: "Error",
          description: "No valid student data found",
          variant: "destructive"
        });
        return;
      }

      // Insert students in batches
      const { data, error } = await supabase
        .from('students')
        .insert(studentsToInsert)
        .select();

      if (error) {
        if (error.code === '23505') {
          toast({
            title: "Warning",
            description: "Some students already exist and were skipped",
            variant: "destructive"
          });
        } else {
          throw error;
        }
      } else {
        toast({
          title: "Success",
          description: `${studentsToInsert.length} students imported and verified successfully`
        });
      }

      setBulkStudentData('');
      setIsBulkDialogOpen(false);
      fetchVoters();
    } catch (error) {
      console.error('Error bulk importing students:', error);
      toast({
        title: "Error",
        description: "Failed to import students",
        variant: "destructive"
      });
    }
  };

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

      fetchVoters();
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

      fetchVoters();
    } catch (error) {
      console.error('Error deleting student:', error);
      toast({
        title: "Error",
        description: "Failed to delete student",
        variant: "destructive"
      });
    }
  };

  const filteredVoters = voters.filter(voter =>
    voter.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    voter.matric_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
    voter.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (isEligible: boolean) => {
    return isEligible ? (
      <Badge className="bg-green-100 text-green-800">Eligible</Badge>
    ) : (
      <Badge variant="outline" className="text-red-600 border-red-600">Not Eligible</Badge>
    );
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <User className="h-5 w-5" />
            <span>Student Registration & Management</span>
          </div>
          <div className="flex space-x-2">
            <Dialog open={isBulkDialogOpen} onOpenChange={setIsBulkDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="bg-green-600 hover:bg-green-700 text-white">
                  <Upload className="h-4 w-4 mr-2" />
                  Bulk Import
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Bulk Import Students</DialogTitle>
                  <DialogDescription>
                    Paste student data in CSV format. Each line should contain: Matric Number, Name, Department, Level, Email (optional)
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="bulk-data">Student Data</Label>
                    <Textarea
                      id="bulk-data"
                      placeholder={`CSC/23/4383, SOYAMA ABEL EMEKU, Computer Science, 300, student@university.edu
ENG/23/1001, John Smith, Engineering, 300
MED/23/2001, Sarah Johnson, Medicine, 400`}
                      value={bulkStudentData}
                      onChange={(e) => setBulkStudentData(e.target.value)}
                      className="min-h-[200px]"
                    />
                  </div>
                  <div className="bg-blue-50 p-3 rounded-md">
                    <p className="text-sm text-blue-800">
                      <strong>Format:</strong> Each line should contain comma-separated values:<br/>
                      Matric Number, Full Name, Department, Level, Email (optional)<br/>
                      All imported students will be automatically verified as eligible voters.
                    </p>
                  </div>
                  <Button onClick={handleBulkImport} className="w-full">
                    Import Students
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
            
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Register Student
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Register New Student</DialogTitle>
                  <DialogDescription>
                    Add a new student to the election database
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="matric">Matric Number *</Label>
                    <Input
                      id="matric"
                      placeholder="CSC/23/4383"
                      value={newStudent.matric_number}
                      onChange={(e) => setNewStudent(prev => ({ ...prev, matric_number: e.target.value }))}
                      className="uppercase"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name *</Label>
                    <Input
                      id="name"
                      placeholder="John Doe"
                      value={newStudent.name}
                      onChange={(e) => setNewStudent(prev => ({ ...prev, name: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="department">Department *</Label>
                    <Input
                      id="department"
                      placeholder="Computer Science"
                      value={newStudent.department}
                      onChange={(e) => setNewStudent(prev => ({ ...prev, department: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="level">Level *</Label>
                    <Select value={newStudent.level} onValueChange={(value) => setNewStudent(prev => ({ ...prev, level: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select level" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="100">100 Level</SelectItem>
                        <SelectItem value="200">200 Level</SelectItem>
                        <SelectItem value="300">300 Level</SelectItem>
                        <SelectItem value="400">400 Level</SelectItem>
                        <SelectItem value="500">500 Level</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email (Optional)</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="student@university.edu"
                      value={newStudent.email}
                      onChange={(e) => setNewStudent(prev => ({ ...prev, email: e.target.value }))}
                    />
                  </div>
                  <Button onClick={handleRegisterStudent} className="w-full">
                    Register Student
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardTitle>
        <CardDescription>
          Register new students and manage their voting eligibility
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

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{voters.length}</div>
              <div className="text-sm text-gray-600">Total Students</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{voters.filter(v => v.is_eligible).length}</div>
              <div className="text-sm text-gray-600">Eligible Voters</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">{voters.filter(v => v.has_voted).length}</div>
              <div className="text-sm text-gray-600">Voted</div>
            </div>
          </div>

          {/* Voters Table */}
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
                {filteredVoters.map((voter) => (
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

          {filteredVoters.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No students found matching your search criteria.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default VoterManagement;
