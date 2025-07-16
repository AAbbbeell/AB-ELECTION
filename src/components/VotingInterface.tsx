
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Vote, Check, User, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Candidate } from '@/types/candidate';

interface VotingInterfaceProps {
  hasVoted: boolean;
  onVoteSubmitted: () => void;
}

const VotingInterface = ({ hasVoted, onVoteSubmitted }: VotingInterfaceProps) => {
  const { toast } = useToast();
  const [candidates, setCandidates] = useState<{ [key: string]: Candidate[] }>({});
  const [positions, setPositions] = useState<Array<{ key: string; title: string; description: string }>>([]);
  const [votes, setVotes] = useState<{ [key: string]: string }>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadCandidates();
  }, []);

  const loadCandidates = async () => {
    try {
      const { data, error } = await supabase
        .from('candidates')
        .select('*')
        .eq('status', 'approved')
        .order('name');

      if (error) throw error;

      // Get unique positions from candidates
      const uniquePositions = [...new Set((data || []).map(c => c.position))].sort();
      
      // Create position objects with descriptions
      const dynamicPositions = uniquePositions.map(position => ({
        key: position.toLowerCase().replace(/\s+/g, ''),
        title: position,
        description: getPositionDescription(position)
      }));

      setPositions(dynamicPositions);

      // Initialize votes state for all positions
      const initialVotes: { [key: string]: string } = {};
      dynamicPositions.forEach(pos => {
        initialVotes[pos.key] = '';
      });
      setVotes(initialVotes);

      // Group candidates by position
      const groupedCandidates = (data || []).reduce((acc, candidate) => {
        const positionKey = candidate.position.toLowerCase().replace(/\s+/g, '');
        if (!acc[positionKey]) {
          acc[positionKey] = [];
        }
        acc[positionKey].push({
          id: candidate.id,
          name: candidate.name,
          studentId: candidate.student_id,
          position: candidate.position,
          department: candidate.department,
          manifesto: candidate.manifesto || '',
          status: candidate.status as 'approved' | 'pending' | 'rejected'
        });
        return acc;
      }, {} as { [key: string]: Candidate[] });

      setCandidates(groupedCandidates);
    } catch (error) {
      console.error('Error loading candidates:', error);
      toast({
        title: "Error",
        description: "Failed to load candidates",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getPositionDescription = (position: string): string => {
    const descriptions: { [key: string]: string } = {
      'president': 'Lead the student government and represent all students',
      'vice president': 'Support the president and lead special initiatives',
      'secretary': 'Manage communications and record keeping',
      'treasurer': 'Oversee financial matters and budget allocation',
      'senator': 'Represent student interests in academic matters'
    };
    return descriptions[position.toLowerCase()] || `Serve as ${position} for the student body`;
  };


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

  const handleSubmitVotes = async () => {
    // Check if at least one position has been voted for
    const votedPositions = positions.filter(pos => {
      const vote = votes[pos.key];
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

    setIsSubmitting(true);
    
    try {
      const studentId = localStorage.getItem('studentId');
      if (!studentId) {
        throw new Error('Student ID not found');
      }

      // Get student's database ID
      const { data: studentData, error: studentError } = await supabase
        .from('students')
        .select('id')
        .eq('matric_number', studentId)
        .single();

      if (studentError) throw studentError;

      // Insert votes into database
      const votesToInsert = [];
      
      for (const position of positions) {
        const voteValue = votes[position.key];
        if (voteValue && voteValue !== 'SKIP') {
          votesToInsert.push({
            voter_id: studentData.id,
            candidate_id: voteValue,
            position: position.title
          });
        }
      }

      if (votesToInsert.length > 0) {
        const { error: insertError } = await supabase
          .from('votes')
          .insert(votesToInsert);

        if (insertError) throw insertError;
      }

      // Count skipped and voted positions
      const skippedCount = positions.filter(pos => votes[pos.key] === 'SKIP').length;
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
    } catch (error) {
      console.error('Error submitting votes:', error);
      toast({
        title: "Error",
        description: "Failed to submit votes. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <Card className="border-0 shadow-lg">
        <CardContent className="p-6">
          <div className="text-center">Loading candidates...</div>
        </CardContent>
      </Card>
    );
  }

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

      {positions.map((position) => {
        const positionCandidates = candidates[position.key] || [];
        
        return (
          <Card key={position.key} className="border-0 shadow-lg">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg">{position.title}</CardTitle>
                  <CardDescription>{position.description}</CardDescription>
                </div>
                <div className="flex items-center space-x-2">
                  {votes[position.key] === 'SKIP' && (
                    <Badge variant="outline" className="text-orange-600 border-orange-600">
                      Skipped
                    </Badge>
                  )}
                  {votes[position.key] && votes[position.key] !== 'SKIP' && (
                    <Badge className="bg-green-100 text-green-800">
                      Vote Cast
                    </Badge>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {positionCandidates.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No approved candidates for this position
                </div>
              ) : (
                <div className="space-y-4">
                  <RadioGroup
                    value={votes[position.key]}
                    onValueChange={(value) => handleVoteChange(position.key, value)}
                  >
                    <div className="grid gap-4">
                      {positionCandidates.map((candidate) => (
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
              )}
            </CardContent>
          </Card>
        );
      })}

      <Card className="border-0 shadow-lg bg-blue-50">
        <CardContent className="pt-6">
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-4">
              Review your choices and submit your vote. You can vote for some positions and skip others.
            </p>
            <Button 
              onClick={handleSubmitVotes}
              disabled={isSubmitting}
              className="bg-blue-600 hover:bg-blue-700 px-8 py-3 text-lg"
              size="lg"
            >
              <Vote className="h-5 w-5 mr-2" />
              {isSubmitting ? 'Submitting...' : 'Submit My Vote'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default VotingInterface;
