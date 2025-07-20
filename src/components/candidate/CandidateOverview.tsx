
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Candidate } from '@/types/candidate';

interface CandidateOverviewProps {
  candidates: Candidate[];
}

const CandidateOverview = ({ candidates }: CandidateOverviewProps) => {
  // Get unique positions from actual candidate data
  const getUniquePositions = () => {
    const positions = [...new Set(candidates.map(c => c.position))];
    console.log('All candidates:', candidates);
    console.log('Unique positions found:', positions);
    return positions.sort(); // Sort alphabetically for consistent display
  };

  const getCandidatesByPosition = () => {
    const positions = getUniquePositions();
    const grouped = positions.reduce((acc, position) => {
      acc[position] = candidates.filter(c => c.position === position && c.status === 'approved');
      return acc;
    }, {} as Record<string, Candidate[]>);
    return grouped;
  };

  const uniquePositions = getUniquePositions();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Candidates Overview</CardTitle>
        <CardDescription>Quick view of approved candidates by position</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {uniquePositions.map(position => {
            const positionCandidates = getCandidatesByPosition()[position] || [];
            return (
              <div key={position} className="border rounded-lg p-4">
                <h3 className="font-semibold text-sm text-gray-700">{position}</h3>
                <p className="text-2xl font-bold text-blue-600">{positionCandidates.length}</p>
                <p className="text-xs text-gray-500">Approved Candidates</p>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

export default CandidateOverview;
