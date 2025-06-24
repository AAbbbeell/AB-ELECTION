
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Vote, Check, User } from 'lucide-react';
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

  const handleSubmitVotes = () => {
    // Check if all positions have been voted for
    const allPositionsVoted = positions.every(pos => votes[pos.key as keyof typeof votes]);
    
    if (!allPositionsVoted) {
      toast({
        title: "Incomplete Ballot",
        description: "Please vote for all positions before submitting.",
        variant: "destructive"
      });
      return;
    }

    // Mock vote submission
    console.log('Votes submitted:', votes);
    
    onVoteSubmitted();
    toast({
      title: "Vote Submitted Successfully!",
      description: "Your vote has been recorded. Thank you for participating in the election."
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
            Vote for each position. You can only vote once, so please review your choices carefully.
          </CardDescription>
        </CardHeader>
      </Card>

      {positions.map((position) => (
        <Card key={position.key} className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="text-lg">{position.title}</CardTitle>
            <CardDescription>{position.description}</CardDescription>
          </CardHeader>
          <CardContent>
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
          </CardContent>
        </Card>
      ))}

      <Card className="border-0 shadow-lg bg-blue-50">
        <CardContent className="pt-6">
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-4">
              Review your choices and submit your vote. This action cannot be undone.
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
