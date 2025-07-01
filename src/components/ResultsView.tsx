import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Vote, User, Check } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface CandidateResult {
  id: string;
  name: string;
  position: string;
  department: string;
  votes: number;
  percentage: number;
}

interface ElectionStats {
  totalRegistered: number;
  totalVoted: number;
  turnoutPercentage: number;
  totalCandidates: number;
}

const ResultsView = () => {
  const { toast } = useToast();
  const [electionStats, setElectionStats] = useState<ElectionStats>({
    totalRegistered: 0,
    totalVoted: 0,
    turnoutPercentage: 0,
    totalCandidates: 0
  });
  const [candidateResults, setCandidateResults] = useState<CandidateResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchElectionData();
  }, []);

  const fetchElectionData = async () => {
    try {
      // Fetch students data for election stats
      const { data: students, error: studentsError } = await supabase
        .from('students')
        .select('*');

      if (studentsError) throw studentsError;

      // Fetch candidates data
      const { data: candidates, error: candidatesError } = await supabase
        .from('candidates')
        .select('*')
        .eq('status', 'approved');

      if (candidatesError) throw candidatesError;

      // Fetch actual votes data
      const { data: votes, error: votesError } = await supabase
        .from('votes')
        .select('candidate_id');

      if (votesError) throw votesError;

      // Calculate election statistics
      const totalRegistered = students?.filter(s => s.is_eligible).length || 0;
      const totalVoted = students?.filter(s => s.has_voted).length || 0;
      const turnoutPercentage = totalRegistered > 0 ? Math.round((totalVoted / totalRegistered) * 100) : 0;
      const totalCandidates = candidates?.length || 0;

      setElectionStats({
        totalRegistered,
        totalVoted,
        turnoutPercentage,
        totalCandidates
      });

      // Calculate actual vote counts for each candidate
      const voteCounts = votes?.reduce((acc, vote) => {
        acc[vote.candidate_id] = (acc[vote.candidate_id] || 0) + 1;
        return acc;
      }, {} as { [key: string]: number }) || {};

      // Process candidate results with real vote data
      const results: CandidateResult[] = (candidates || []).map(candidate => {
        const voteCount = voteCounts[candidate.id] || 0;
        const totalVotesForPosition = Object.entries(voteCounts).reduce((sum, [candidateId, count]) => {
          const candidatePosition = candidates?.find(c => c.id === candidateId)?.position;
          return candidatePosition === candidate.position ? sum + count : sum;
        }, 0);
        
        const percentage = totalVotesForPosition > 0 ? Math.round((voteCount / totalVotesForPosition) * 100) : 0;
        
        return {
          id: candidate.id,
          name: candidate.name,
          position: candidate.position,
          department: candidate.department,
          votes: voteCount,
          percentage
        };
      });

      setCandidateResults(results);
    } catch (error) {
      console.error('Error fetching election data:', error);
      toast({
        title: "Error",
        description: "Failed to load election results",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getResultsByPosition = (position: string) => {
    return candidateResults
      .filter(candidate => candidate.position === position)
      .sort((a, b) => b.votes - a.votes);
  };

  const getChartData = () => {
    const positions = ['President', 'Vice President', 'Secretary', 'Treasurer'];
    return positions.map(position => ({
      position,
      votes: getResultsByPosition(position).reduce((sum, candidate) => sum + candidate.votes, 0)
    }));
  };

  const getPieData = () => [
    { name: 'Voted', value: electionStats.totalVoted, color: '#3b82f6' },
    { name: 'Not Voted', value: electionStats.totalRegistered - electionStats.totalVoted, color: '#e5e7eb' }
  ];

  const COLORS = ['#3b82f6', '#e5e7eb'];

  const renderPositionResults = (title: string, results: CandidateResult[], description: string) => (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {results.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No candidates for this position</p>
        ) : (
          <div className="space-y-4">
            {results.map((candidate, index) => (
              <div key={candidate.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{candidate.name}</p>
                    <p className="text-sm text-gray-600">{candidate.department}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{candidate.votes} votes</p>
                    <p className="text-sm text-gray-600">{candidate.percentage}%</p>
                  </div>
                </div>
                <Progress value={candidate.percentage} className="h-2" />
                {index === 0 && candidate.votes > 0 && (
                  <Badge className="bg-green-100 text-green-800">
                    <Check className="h-3 w-3 mr-1" />
                    Leading
                  </Badge>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="text-gray-500">Loading election results...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Election Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Eligible Voters</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{electionStats.totalRegistered}</div>
            <p className="text-xs text-muted-foreground">Registered voters</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Votes Cast</CardTitle>
            <Vote className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{electionStats.totalVoted}</div>
            <p className="text-xs text-muted-foreground">Total votes submitted</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Turnout</CardTitle>
            <Check className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{electionStats.turnoutPercentage}%</div>
            <p className="text-xs text-muted-foreground">Voter participation</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Candidates</CardTitle>
            <User className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{electionStats.totalCandidates}</div>
            <p className="text-xs text-muted-foreground">Approved candidates</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Votes by Position</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={getChartData()}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="position" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="votes" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Voter Turnout</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={getPieData()}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {getPieData().map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Results */}
      <div className="grid md:grid-cols-2 gap-6">
        {renderPositionResults('President', getResultsByPosition('President'), 'Lead the student government')}
        {renderPositionResults('Vice President', getResultsByPosition('Vice President'), 'Support the president and lead initiatives')}
        {renderPositionResults('Secretary', getResultsByPosition('Secretary'), 'Manage communications and records')}
        {renderPositionResults('Treasurer', getResultsByPosition('Treasurer'), 'Oversee financial matters')}
      </div>

      {/* Real-time Status */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="pt-6">
          <div className="text-center">
            <Vote className="h-12 w-12 text-blue-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-blue-900 mb-2">Election Status: Active</h3>
            <p className="text-blue-700">
              Results are updated in real-time based on actual vote data. 
              {electionStats.totalCandidates > 0 
                ? `Currently showing ${electionStats.totalCandidates} approved candidates across all positions.`
                : 'No candidates have been approved yet.'
              }
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ResultsView;
