
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { User } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Student } from '@/types';
import { VoterTable } from './voter/VoterTable';
import { DEBOUNCE_DELAY, TOAST_MESSAGES } from '@/constants';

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
      const sanitizedQuery = searchQuery.replace(/[%_\\]/g, '\\$&').slice(0, 100);
      const { data, error } = await supabase
        .from('students')
        .select('*')
        .or(`name.ilike.%${sanitizedQuery}%,matric_number.ilike.%${sanitizedQuery}%,department.ilike.%${sanitizedQuery}%`)
        .order('registered_at', { ascending: false })
        .limit(100);

      if (error) throw error;
      setVoters(data || []);
    } catch (error) {
      toast({
        title: 'Error',
        description: TOAST_MESSAGES.ERROR.FETCH_FAILED,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleStudentUpdated = () => {
    searchStudents(searchTerm);
    onStatsChange?.();
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      searchStudents(searchTerm);
    }, DEBOUNCE_DELAY);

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
          <div className="flex items-center space-x-2">
            <Input
              placeholder="Search by name, ID, or department..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
            {isLoading && (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary" />
            )}
          </div>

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
