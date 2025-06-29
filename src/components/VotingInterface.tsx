
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Vote, Check, User, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface VotingInterfaceProps {
  hasVoted: boolean;
  onVoteSubmitted: () => void;
}

const VotingInterface = ({ hasVoted, onVoteSubmitted }: VotingInterfaceProps) => {
  const { toast } = useToast();
  const [votes, setVotes] = useState({
    president: '',
    vicePresident: '',
    secretary: '',
    treasurer: ''
  });

  const candidates = {
    president: [
      { id: 'p1', name: 'John Smith', department: 'Computer Science', manifesto: 'Digital transformation for all students' },
      { id: 'p2', name: 'Sarah Johnson', department: 'Engineering', manifesto: 'Infrastructure and student welfare' },
      { id: 'p3', name: 'Michael Brown', department: 'Business Admin', manifesto: 'Economic empowerment and innovation' }
    ],
    vicePresident: [
      { id: 'vp1', name: 'Emily Davis', department: 'Medicine', manifesto: 'Health and wellness programs' },
      { id: 'vp2', name: 'David Wilson', department: 'Law', manifesto: 'Student rights and advocacy' }
    ],
    secretary: [
      { id: 's1', name: 'Lisa Chen', department: 'Communications', manifesto: 'Transparent communication systems' },
      { id: 's2', name: 'Robert Garcia', department: 'Education', manifesto: 'Academic excellence initiatives' }
    ],
    treasurer: [
      { id: 't1', name: 'Maria Rodriguez', department: 'Economics', manifesto: 'Financial transparency and accountability' },
      { id: 't2', name: 'James Taylor', department: 'Accounting', manifesto: 'Smart budget allocation and savings' }
    ]
  };

  const positions = [
    { key: 'president', title: 'President', description: 'Lead the student government and represent all students' },
    { key: 'vicePresident', title: 'Vice President', description: 'Support the president and lead special initiatives' },
    { key: 'secretary', title: 'Secretary', description: 'Manage communications and record keeping' },
    { key: 'treasurer', title: 'Treasurer', description: 'Oversee financial matters and budget allocation' }
  ];

  const handleVoteChange = (position: string, candidateId: string) => {
    setVotes(prev => ({
      ...prev,
      [position]: candidateId
    }));
  };

  const handleSkipPosition = (position: string) => {
    setVotes(prev => ({
      ...prev,
      [position]: 'SKIP'
    }));
  };

  const handleSubmitVotes = () => {
    // Check if at least one position has been voted for
    const votedPositions = positions.filter(pos => {
      const vote = votes[pos.key as keyof typeof votes];
      return vote && vote !== 'SKIP';
    });
    
    if (votedPositions.length === 0) {
      toast({
        title: "No Votes Cast",
        description: "Please vote for at least one position or skip all positions to submit a blank ballot.",
        variant: "destructive"
      });
      return;
    }

    // Count skipped and voted positions
    const skippedCount = positions.filter(pos => votes[pos.key as keyof typeof votes] === 'SKIP').length;
    const votedCount = votedPositions.length;
    const unselectedCount = positions.length - skippedCount - votedCount;

    console.log('Votes submitted:', {
      votes,
      votedPositions: votedCount,
      skippedPositions: skippedCount,
      unselectedPositions: unselectedCount
    });
    
    onVoteSubmitted();
    toast({
      title: "Vote Submitted Successfully!",
      description: `You voted for ${votedCount} position(s) and skipped ${skippedCount + unselectedCount} position(s). Thank you for participating!`
    });
  };

  if (hasVoted) {
    return (
      <Card className="border-0 shadow-lg">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center space-x-2 text-green-600">
            <Check className="h-6 w-6" />
            <span>Vote Successfully Submitted</span>
          </CardTitle>
          <CardDescription>
            Thank you for participating in the student election. Your vote has been recorded.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center">
          <div className="bg-green-50 border border-green-200 rounded-lg p-6">
            <Vote className="h-12 w-12 text-green-600 mx-auto mb-4" />
            <p className="text-green-800 font-medium">
              Your vote is secure and has been counted in the election results.
            </p>
            <p className="text-green-600 text-sm mt-2">
              Results will be announced after the voting period closes.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Vote className="h-5 w-5 text-blue-600" />
            <span>Cast Your Vote</span>
          </CardTitle>
          <CardDescription>
            Vote for candidates you support. You can skip positions you don't want to vote for.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start space-x-2">
              <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-blue-800">Optional Voting</p>
                <p className="text-sm text-blue-700">
                  You are not required to vote for every position. You can skip positions you're not interested in by clicking "Skip this position" or simply leave them unselected.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {positions.map((position) => (
        <Card key={position.key} className="border-0 shadow-lg">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg">{position.title}</CardTitle>
                <CardDescription>{position.description}</CardDescription>
              </div>
              <div className="flex items-center space-x-2">
                {votes[position.key as keyof typeof votes] === 'SKIP' && (
                  <Badge variant="outline" className="text-orange-600 border-orange-600">
                    Skipped
                  </Badge>
                )}
                {votes[position.key as keyof typeof votes] && votes[position.key as keyof typeof votes] !== 'SKIP' && (
                  <Badge className="bg-green-100 text-green-800">
                    Vote Cast
                  </Badge>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <RadioGroup
                value={votes[position.key as keyof typeof votes]}
                onValueChange={(value) => handleVoteChange(position.key, value)}
              >
                <div className="grid gap-4">
                  {candidates[position.key as keyof typeof candidates].map((candidate) => (
                    <div key={candidate.id} className="flex items-start space-x-3 p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                      <RadioGroupItem value={candidate.id} id={candidate.id} className="mt-1" />
                      <Label htmlFor={candidate.id} className="flex-1 cursor-pointer">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-medium text-gray-900">{candidate.name}</p>
                            <p className="text-sm text-gray-600">{candidate.department}</p>
                            <p className="text-sm text-gray-700 mt-1">{candidate.manifesto}</p>
                          </div>
                          <User className="h-8 w-8 text-gray-400" />
                        </div>
                      </Label>
                    </div>
                  ))}
                </div>
              </RadioGroup>
              
              {/* Skip Option */}
              <div className="pt-2 border-t">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleSkipPosition(position.key)}
                  className="text-orange-600 border-orange-300 hover:bg-orange-50"
                >
                  Skip this position
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}

      <Card className="border-0 shadow-lg bg-blue-50">
        <CardContent className="pt-6">
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-4">
              Review your choices and submit your vote. You can vote for some positions and skip others.
            </p>
            <Button 
              onClick={handleSubmitVotes}
              className="bg-blue-600 hover:bg-blue-700 px-8 py-3 text-lg"
              size="lg"
            >
              <Vote className="h-5 w-5 mr-2" />
              Submit My Vote
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default VotingInterface;
