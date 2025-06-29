
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Candidate, CANDIDATE_POSITIONS } from '@/types/candidate';

interface CandidateOverviewProps {
  candidates: Candidate[];
}

const CandidateOverview = ({ candidates }: CandidateOverviewProps) => {
  const getCandidatesByPosition = () => {
    const grouped = CANDIDATE_POSITIONS.reduce((acc, position) => {
      acc[position] = candidates.filter(c => c.position === position && c.status === 'approved');
      return acc;
    }, {} as Record<string, Candidate[]>);
    return grouped;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Candidates Overview</CardTitle>
        <CardDescription>Quick view of approved candidates by position</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {CANDIDATE_POSITIONS.map(position => {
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
