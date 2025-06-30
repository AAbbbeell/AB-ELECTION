
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface StudentRegistrationFormProps {
  onStudentAdded: () => void;
}

export const StudentRegistrationForm = ({ onStudentAdded }: StudentRegistrationFormProps) => {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newStudent, setNewStudent] = useState({
    matric_number: '',
    name: '',
    department: '',
    level: '',
    email: ''
  });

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
      onStudentAdded();
    } catch (error) {
      console.error('Error registering student:', error);
      toast({
        title: "Error",
        description: "Failed to register student",
        variant: "destructive"
      });
    }
  };

  return (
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
  );
};
