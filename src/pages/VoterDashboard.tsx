
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Vote, User, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import VotingInterface from '@/components/VotingInterface';

const VoterDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [studentInfo, setStudentInfo] = useState({
    id: '',
    name: 'SOYAMA ABEL EMEKU',
    hasVoted: false,
    eligibilityStatus: 'approved'
  });

  useEffect(() => {
    const userRole = localStorage.getItem('userRole');
    const studentId = localStorage.getItem('studentId');
    
    if (userRole !== 'student' || !studentId) {
      navigate('/');
      return;
    }

    setStudentInfo(prev => ({
      ...prev,
      id: studentId
    }));
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('studentId');
    navigate('/');
    toast({
      title: "Logged Out",
      description: "You have been successfully logged out."
    });
  };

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
              <Button onClick={handleLogout} variant="outline" size="sm">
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
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-lg font-semibold">{studentInfo.name}</p>
              <p className="text-gray-600">Student ID: {studentInfo.id}</p>
            </div>
            <div className="text-right space-y-2">
              <div>
                <Badge 
                  variant={studentInfo.eligibilityStatus === 'approved' ? 'default' : 'secondary'}
                  className="bg-green-100 text-green-800"
                >
                  <Check className="h-3 w-3 mr-1" />
                  Eligible to Vote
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
          </CardContent>
        </Card>

        {/* Voting Interface */}
        {studentInfo.eligibilityStatus === 'approved' ? (
          <VotingInterface 
            hasVoted={studentInfo.hasVoted}
            onVoteSubmitted={() => setStudentInfo(prev => ({ ...prev, hasVoted: true }))}
          />
        ) : (
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="text-center text-yellow-600">Pending Approval</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-gray-600 mb-4">
                Your voter registration is currently under review. 
                Please check back later or contact the election committee.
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
