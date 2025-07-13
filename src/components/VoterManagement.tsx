
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { User, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { StudentRegistrationForm } from './voter/StudentRegistrationForm';
import { BulkImportDialog } from './voter/BulkImportDialog';
import { VoterStatistics } from './voter/VoterStatistics';
import { VoterTable } from './voter/VoterTable';

interface Student {
  id: string;
  matric_number: string;
  name: string;
  department: string;
  level: string;
  email?: string;
  is_eligible: boolean;
  has_voted: boolean;
  registered_at: string;
}

const VoterManagement = () => {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [voters, setVoters] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    fetchVoters();
  }, []);

  const fetchVoters = async () => {
    try {
      setIsRefreshing(true);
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
      setIsRefreshing(false);
    }
  };

  const handleRefresh = () => {
    fetchVoters();
  };

  const filteredVoters = voters.filter(voter =>
    voter.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    voter.matric_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
    voter.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
            <Button 
              onClick={handleRefresh} 
              variant="outline" 
              size="sm"
              disabled={isRefreshing}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <BulkImportDialog onStudentsImported={fetchVoters} />
            <StudentRegistrationForm onStudentAdded={fetchVoters} />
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
          <VoterStatistics 
            totalStudents={voters.length}
            eligibleVoters={voters.filter(v => v.is_eligible).length}
            votedCount={voters.filter(v => v.has_voted).length}
          />

          {/* Voters Table */}
          <VoterTable voters={filteredVoters} onVoterUpdated={fetchVoters} />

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
