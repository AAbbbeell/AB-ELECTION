
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Vote, User, Check } from 'lucide-react';

const ResultsView = () => {
  const electionStats = {
    totalRegistered: 15,
    totalVoted: 5,
    turnoutPercentage: 33.3
  };

  const presidentialResults = [
    { name: 'John Smith', votes: 2, percentage: 40, department: 'Computer Science' },
    { name: 'Sarah Johnson', votes: 2, percentage: 40, department: 'Engineering' },
    { name: 'Michael Brown', votes: 1, percentage: 20, department: 'Business' }
  ];

  const vicePresidentialResults = [
    { name: 'Emily Davis', votes: 3, percentage: 60, department: 'Medicine' },
    { name: 'David Wilson', votes: 2, percentage: 40, department: 'Law' }
  ];

  const secretaryResults = [
    { name: 'Lisa Chen', votes: 3, percentage: 60, department: 'Communications' },
    { name: 'Robert Garcia', votes: 2, percentage: 40, department: 'Education' }
  ];

  const treasurerResults = [
    { name: 'Maria Rodriguez', votes: 4, percentage: 80, department: 'Economics' },
    { name: 'James Taylor', votes: 1, percentage: 20, department: 'Accounting' }
  ];

  const chartData = [
    { position: 'President', votes: 5 },
    { position: 'Vice President', votes: 5 },
    { position: 'Secretary', votes: 5 },
    { position: 'Treasurer', votes: 5 }
  ];

  const pieData = [
    { name: 'Voted', value: electionStats.totalVoted, color: '#3b82f6' },
    { name: 'Not Voted', value: electionStats.totalRegistered - electionStats.totalVoted, color: '#e5e7eb' }
  ];

  const COLORS = ['#3b82f6', '#e5e7eb'];

  const renderPositionResults = (title: string, results: any[], description: string) => (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {results.map((candidate, index) => (
            <div key={index} className="space-y-2">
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
              {index === 0 && candidate.percentage > 0 && (
                <Badge className="bg-green-100 text-green-800">
                  <Check className="h-3 w-3 mr-1" />
                  Leading
                </Badge>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Election Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Registered</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{electionStats.totalRegistered}</div>
            <p className="text-xs text-muted-foreground">Eligible voters</p>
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
      </div>

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Votes by Position</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData}>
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
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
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
        {renderPositionResults('President', presidentialResults, 'Lead the student government')}
        {renderPositionResults('Vice President', vicePresidentialResults, 'Support the president and lead initiatives')}
        {renderPositionResults('Secretary', secretaryResults, 'Manage communications and records')}
        {renderPositionResults('Treasurer', treasurerResults, 'Oversee financial matters')}
      </div>

      {/* Real-time Status */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="pt-6">
          <div className="text-center">
            <Vote className="h-12 w-12 text-blue-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-blue-900 mb-2">Election Status: Active</h3>
            <p className="text-blue-700">
              Results are updated in real-time as votes are submitted. 
              Final results will be announced after the voting period closes.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ResultsView;
