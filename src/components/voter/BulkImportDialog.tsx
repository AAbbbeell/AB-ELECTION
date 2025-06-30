
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Upload } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface BulkImportDialogProps {
  onStudentsImported: () => void;
}

export const BulkImportDialog = ({ onStudentsImported }: BulkImportDialogProps) => {
  const { toast } = useToast();
  const [isBulkDialogOpen, setIsBulkDialogOpen] = useState(false);
  const [bulkStudentData, setBulkStudentData] = useState('');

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
      onStudentsImported();
    } catch (error) {
      console.error('Error bulk importing students:', error);
      toast({
        title: "Error",
        description: "Failed to import students",
        variant: "destructive"
      });
    }
  };

  return (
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
  );
};
