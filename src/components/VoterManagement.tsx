
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { User } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';



import { VoterTable } from './voter/VoterTable';

interface Student {
  id: string;
  matric_number: string;
  name: string;
  department: string;
  level: string;
  email?: string;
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

interface VoterManagementProps {
  onStatsChange?: () => void;
}

const VoterManagement = ({ onStatsChange }: VoterManagementProps) => {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [voters, setVoters] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const searchStudents = async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setVoters([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('students')
        .select('*')
        .or(`name.ilike.%${searchQuery}%,matric_number.ilike.%${searchQuery}%,department.ilike.%${searchQuery}%`)
        .order('registered_at', { ascending: false });

      if (error) throw error;
      setVoters(data || []);
    } catch (error) {
      console.error('Error searching students:', error);
      toast({
        title: "Error",
        description: "Failed to search students",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleStudentUpdated = () => {
    // Refresh the search results
    searchStudents(searchTerm);
    // Refresh dashboard stats
    onStatsChange?.();
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      searchStudents(searchTerm);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  const filteredVoters = voters;


  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <User className="h-5 w-5" />
          <span>Student Search & Management</span>
        </CardTitle>
        <CardDescription>
          Search for students in the database and manage their voting eligibility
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
            {isLoading && (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary"></div>
            )}
          </div>


          {/* Voters Table */}
          <VoterTable voters={filteredVoters} onStudentUpdated={handleStudentUpdated} />

          {filteredVoters.length === 0 && searchTerm && (
            <div className="text-center py-8 text-gray-500">
              No students found matching your search criteria.
            </div>
          )}
          {filteredVoters.length === 0 && !searchTerm && (
            <div className="text-center py-8 text-gray-500">
              Start typing to search for students.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default VoterManagement;
