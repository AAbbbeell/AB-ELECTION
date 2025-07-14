
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Vote, User, Check, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import VotingInterface from '@/components/VotingInterface';
import { supabase } from '@/integrations/supabase/client';

const VoterDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [studentInfo, setStudentInfo] = useState({
    id: '',
    name: '',
    department: '',
    level: '',
    hasVoted: false,
    isEligible: false
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const userRole = localStorage.getItem('userRole');
    const studentId = localStorage.getItem('studentId');
    
    if (userRole !== 'student' || !studentId) {
      navigate('/');
      return;
    }

    // Fetch fresh data from database
    fetchStudentData(studentId);
  }, [navigate]);

  const fetchStudentData = async (matricNumber: string) => {
    try {
      setIsLoading(true);
      const { data: student, error } = await supabase
        .from('students')
        .select('*')
        .eq('matric_number', matricNumber)
        .single();

      if (error) throw error;

      if (student) {
        // Check if student has voted by looking at votes table
        const { data: votes } = await supabase
          .from('votes')
          .select('id')
          .eq('voter_id', student.id);

        const hasVoted = (votes && votes.length > 0);

        setStudentInfo({
          id: student.matric_number,
          name: student.name,
          department: student.department,
          level: student.level,
          hasVoted: hasVoted,
          isEligible: student.is_eligible
        });

        // Update localStorage with fresh data
        localStorage.setItem('hasVoted', hasVoted.toString());
        localStorage.setItem('isEligible', student.is_eligible.toString());
        localStorage.setItem('studentName', student.name);
      }
    } catch (error) {
      console.error('Error fetching student data:', error);
      toast({
        title: "Error",
        description: "Failed to load student information",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVoteSubmitted = async () => {
    try {
      // The vote has been recorded - update local state immediately
      setStudentInfo(prev => ({ ...prev, hasVoted: true }));
      localStorage.setItem('hasVoted', 'true');
      
      // Refresh data from database to ensure sync
      await fetchStudentData(studentInfo.id);
      
      toast({
        title: "Vote Submitted",
        description: "Your vote has been recorded successfully!",
      });
    } catch (error) {
      console.error('Error updating vote status:', error);
      toast({
        title: "Warning",
        description: "Vote recorded but status update failed",
        variant: "destructive"
      });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('studentId');
    localStorage.removeItem('studentName');
    localStorage.removeItem('isEligible');
    localStorage.removeItem('hasVoted');
    navigate('/');
    toast({
      title: "Logged Out",
      description: "You have been successfully logged out."
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading student information...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <Vote className="h-6 w-6 text-blue-600" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">Student Voting Portal</h1>
                <p className="text-sm text-gray-500">University Student Elections</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-700">{studentInfo.name}</p>
                <p className="text-xs text-gray-500">{studentInfo.id}</p>
              </div>
              <Button onClick={() => {
                localStorage.removeItem('userRole');
                localStorage.removeItem('studentId');
                localStorage.removeItem('studentName');
                localStorage.removeItem('isEligible');
                localStorage.removeItem('hasVoted');
                navigate('/');
                toast({
                  title: "Logged Out",
                  description: "You have been successfully logged out."
                });
              }} variant="outline" size="sm">
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Student Status */}
        <Card className="mb-8 border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <User className="h-5 w-5" />
              <span>Voter Status</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-lg font-semibold">{studentInfo.name}</p>
                <p className="text-gray-600">Matric Number: {studentInfo.id}</p>
                {studentInfo.department && (
                  <p className="text-gray-600">Department: {studentInfo.department}</p>
                )}
                {studentInfo.level && (
                  <p className="text-gray-600">Level: {studentInfo.level}</p>
                )}
              </div>
              <div className="space-y-2">
                <div>
                  <Badge 
                    variant={studentInfo.isEligible ? 'default' : 'secondary'}
                    className={studentInfo.isEligible ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}
                  >
                    {studentInfo.isEligible ? (
                      <>
                        <Check className="h-3 w-3 mr-1" />
                        Eligible to Vote
                      </>
                    ) : (
                      <>
                        <AlertCircle className="h-3 w-3 mr-1" />
                        Pending Approval
                      </>
                    )}
                  </Badge>
                </div>
                <div>
                  <Badge 
                    variant={studentInfo.hasVoted ? 'default' : 'outline'}
                    className={studentInfo.hasVoted ? 'bg-blue-100 text-blue-800' : ''}
                  >
                    {studentInfo.hasVoted ? 'Vote Submitted' : 'Not Voted Yet'}
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Voting Interface */}
        {studentInfo.isEligible ? (
          <VotingInterface 
            hasVoted={studentInfo.hasVoted}
            onVoteSubmitted={handleVoteSubmitted}
          />
        ) : (
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="text-center text-yellow-600 flex items-center justify-center space-x-2">
                <AlertCircle className="h-5 w-5" />
                <span>Pending Approval</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <p className="text-gray-600">
                Your voter registration is currently under review by the election committee.
              </p>
              <p className="text-sm text-gray-500">
                Please check back later or contact the student affairs office for more information.
              </p>
              <Badge variant="outline" className="text-yellow-600 border-yellow-600">
                Awaiting Admin Approval
              </Badge>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default VoterDashboard;
