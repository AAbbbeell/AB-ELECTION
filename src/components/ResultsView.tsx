import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Users, Vote, Award } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface VoteResult {
  candidate_id: string;
  candidate_name: string;
  position: string;
  department: string;
  vote_count: number;
  percentage: number;
}

interface OverallStats {
  totalVoters: number;
  totalVotes: number;
  turnoutPercentage: number;
  positionStats: { [key: string]: number };
}

const ResultsView = () => {
  const { toast } = useToast();
  const [results, setResults] = useState<VoteResult[]>([]);
  const [stats, setStats] = useState<OverallStats>({
    totalVoters: 0,
    totalVotes: 0,
    turnoutPercentage: 0,
    positionStats: {}
  });
  const [isLoading, setIsLoading] = useState(true);
<<<<<<< HEAD
  const [positions, setPositions] = useState<string[]>([]);
=======
  const [availablePositions, setAvailablePositions] = useState<string[]>([]);
>>>>>>> main

  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    setIsLoading(true);
    try {
      // Fetch vote results with candidate information
      const { data: votesData, error: votesError } = await supabase
        .from('votes')
        .select(`
          candidate_id,
          position,
          voter_id,
          candidates!votes_candidate_id_fkey(name, department, position)
        `);

      if (votesError) throw votesError;

      // Fetch unique positions from candidates
      const { data: positionsData, error: positionsError } = await supabase
        .from('candidates')
        .select('position');

      if (positionsError) throw positionsError;

      // Get unique positions
      const uniquePositions = Array.from(new Set((positionsData || []).map(c => c.position)));
      setPositions(uniquePositions);

      // Fetch total eligible voters (no longer need has_voted column)
      const { data: studentsData, error: studentsError } = await supabase
        .from('students')
        .select('id')
        .eq('is_eligible', true);

      if (studentsError) throw studentsError;

      // Process vote results
      const votesByCandidate: { [key: string]: { candidate_name: string; position: string; department: string; count: number } } = {};
      const positionTotals: { [key: string]: number } = {};

      (votesData || []).forEach(vote => {
        const key = `${vote.candidate_id}-${vote.position}`;
        if (!votesByCandidate[key]) {
          votesByCandidate[key] = {
            candidate_name: vote.candidates?.name || 'Unknown',
            position: vote.position,
            department: vote.candidates?.department || 'Unknown',
            count: 0
          };
        }
        votesByCandidate[key].count++;
        positionTotals[vote.position] = (positionTotals[vote.position] || 0) + 1;
      });

      // Convert to results array with percentages
      const resultsArray: VoteResult[] = Object.entries(votesByCandidate).map(([key, data]) => {
        const [candidate_id] = key.split('-');
        const totalVotesForPosition = positionTotals[data.position] || 1;
        return {
          candidate_id,
          candidate_name: data.candidate_name,
          position: data.position,
          department: data.department,
          vote_count: data.count,
          percentage: (data.count / totalVotesForPosition) * 100
        };
      });

      // Get unique positions from the data
      const uniquePositions = [...new Set(resultsArray.map(r => r.position))].sort();
      setAvailablePositions(uniquePositions);

      // Calculate overall stats - count voters who have voted by checking votes table
      const totalVoters = studentsData?.length || 0;
      const votersWhoVoted = votesData ? [...new Set(votesData.map(vote => vote.voter_id))].length : 0;
      const totalVotes = (votesData || []).length;
      const turnoutPercentage = totalVoters > 0 ? (votersWhoVoted / totalVoters) * 100 : 0;

      setResults(resultsArray);
      setStats({
        totalVoters,
        totalVotes,
        turnoutPercentage,
        positionStats: positionTotals
      });

    } catch (error) {
      console.error('Error fetching results:', error);
      toast({
        title: "Error",
        description: "Failed to load election results",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

<<<<<<< HEAD
  const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444'];
=======
  const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#F97316', '#14B8A6', '#F43F5E'];
>>>>>>> main

  // Prepare chart data using available positions
  const chartData = availablePositions.map((position, index) => ({
    position,
    votes: stats.positionStats[position] || 0,
    color: colors[index % colors.length]
  }));

  const pieData = availablePositions.map((position, index) => ({
    name: position,
    value: stats.positionStats[position] || 0,
    color: colors[index % colors.length]
  }));

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="text-gray-500">Loading election results...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
<<<<<<< HEAD
      {/* Header without Refresh Button */}
      <div className="flex flex-col">
=======
      {/* Header */}
      <div>
>>>>>>> main
        <h2 className="text-2xl font-bold text-gray-900">Election Results & Analytics</h2>
        <p className="text-gray-600">Real-time election results and voter analytics</p>
      </div>

      {/* Overall Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Eligible Voters</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalVoters}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Votes Cast</CardTitle>
            <Vote className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.totalVotes}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Voter Turnout</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {stats.turnoutPercentage.toFixed(1)}%
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Positions</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{availablePositions.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Votes by Position</CardTitle>
            <CardDescription>Distribution of votes across all positions</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="position" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="votes" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Vote Distribution</CardTitle>
            <CardDescription>Percentage breakdown by position</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Results by Position */}
      {availablePositions.map((position) => {
        const positionResults = results.filter(r => r.position === position);
        const sortedResults = positionResults.sort((a, b) => b.vote_count - a.vote_count);

        return (
          <Card key={position}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg">{position}</CardTitle>
                  <CardDescription>
                    {stats.positionStats[position] || 0} total votes cast
                  </CardDescription>
                </div>
                {sortedResults.length > 0 && (
                  <Badge className="bg-green-100 text-green-800">
                    Leading: {sortedResults[0].candidate_name}
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {sortedResults.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No votes recorded for this position yet
                </div>
              ) : (
                <div className="space-y-4">
                  {sortedResults.map((result, index) => (
                    <div key={result.candidate_id} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                            index === 0 ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-600'
                          }`}>
                            #{index + 1}
                          </div>
                          <div>
                            <p className="font-medium">{result.candidate_name}</p>
                            <p className="text-sm text-gray-600">{result.department}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{result.vote_count} votes</p>
                          <p className="text-sm text-gray-600">{result.percentage.toFixed(1)}%</p>
                        </div>
                      </div>
                      <Progress value={result.percentage} className="h-2" />
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default ResultsView;
