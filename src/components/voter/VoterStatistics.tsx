
interface VoterStatisticsProps {
  totalStudents: number;
  eligibleVoters: number;
  votedCount: number;
}

export const VoterStatistics = ({ totalStudents, eligibleVoters, votedCount }: VoterStatisticsProps) => {
  return (
    <div className="grid grid-cols-3 gap-4 mb-4">
      <div className="text-center p-4 bg-blue-50 rounded-lg">
        <div className="text-2xl font-bold text-blue-600">{totalStudents}</div>
        <div className="text-sm text-gray-600">Total Students</div>
      </div>
      <div className="text-center p-4 bg-green-50 rounded-lg">
        <div className="text-2xl font-bold text-green-600">{eligibleVoters}</div>
        <div className="text-sm text-gray-600">Eligible Voters</div>
      </div>
      <div className="text-center p-4 bg-purple-50 rounded-lg">
        <div className="text-2xl font-bold text-purple-600">{votedCount}</div>
        <div className="text-sm text-gray-600">Voted</div>
      </div>
    </div>
  );
};
