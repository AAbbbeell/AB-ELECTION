
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Edit, Trash2, Plus, Search } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import EditVoteDialog from '@/components/vote/EditVoteDialog';
import AddVoteDialog from '@/components/vote/AddVoteDialog';

interface Vote {
  id: string;
  voter_id: string;
  candidate_id: string;
  position: string;
  voted_at: string;
  created_by: string | null;
  voter_name: string;
  voter_matric: string;
  candidate_name: string;
}

interface VoteStats {
  totalVotes: number;
  votesByPosition: { [key: string]: number };
}

const VoteManagement = () => {
  const { toast } = useToast();
  const [votes, setVotes] = useState<Vote[]>([]);
  const [filteredVotes, setFilteredVotes] = useState<Vote[]>([]);
  const [stats, setStats] = useState<VoteStats>({ totalVotes: 0, votesByPosition: {} });
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPosition, setSelectedPosition] = useState<string>('all');
  const [editingVote, setEditingVote] = useState<Vote | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  useEffect(() => {
    fetchVotes();
  }, []);

  useEffect(() => {
    filterVotes();
  }, [votes, selectedPosition]);

  const fetchVotes = async () => {
    try {
      const { data: votesData, error } = await supabase
        .from('votes')
        .select(`
          *,
          students!votes_voter_id_fkey(name, matric_number),
          candidates!votes_candidate_id_fkey(name)
        `)
        .order('voted_at', { ascending: false });

      if (error) throw error;

      const formattedVotes: Vote[] = (votesData || []).map(vote => ({
        id: vote.id,
        voter_id: vote.voter_id,
        candidate_id: vote.candidate_id,
        position: vote.position,
        voted_at: vote.voted_at,
        created_by: vote.created_at, // Using created_at since created_by doesn't exist
        voter_name: vote.students?.name || 'Unknown',
        voter_matric: vote.students?.matric_number || 'Unknown',
        candidate_name: vote.candidates?.name || 'Unknown'
      }));

      setVotes(formattedVotes);

      // Calculate stats
      const totalVotes = formattedVotes.length;
      const votesByPosition = formattedVotes.reduce((acc, vote) => {
        acc[vote.position] = (acc[vote.position] || 0) + 1;
        return acc;
      }, {} as { [key: string]: number });

      setStats({ totalVotes, votesByPosition });
    } catch (error) {
      console.error('Error fetching votes:', error);
      toast({
        title: "Error",
        description: "Failed to load votes data",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const filterVotes = () => {
    if (selectedPosition === 'all') {
      setFilteredVotes(votes);
    } else {
      setFilteredVotes(votes.filter(vote => vote.position === selectedPosition));
    }
  };

  const handleDeleteVote = async (voteId: string) => {
    if (!confirm('Are you sure you want to delete this vote?')) return;

    try {
      const { error } = await supabase
        .from('votes')
        .delete()
        .eq('id', voteId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Vote deleted successfully"
      });

      fetchVotes();
    } catch (error) {
      console.error('Error deleting vote:', error);
      toast({
        title: "Error",
        description: "Failed to delete vote",
        variant: "destructive"
      });
    }
  };

  const handleVoteUpdated = () => {
    fetchVotes();
    setEditingVote(null);
  };

  const handleVoteAdded = () => {
    fetchVotes();
    setIsAddDialogOpen(false);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="text-gray-500">Loading votes data...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Votes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.totalVotes}</div>
          </CardContent>
        </Card>

        {Object.entries(stats.votesByPosition).map(([position, count]) => (
          <Card key={position}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">{position}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{count}</div>
              <p className="text-xs text-muted-foreground">votes cast</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters and Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Vote Management</span>
            <Button onClick={() => setIsAddDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Vote
            </Button>
          </CardTitle>
          <CardDescription>
            View and manage individual votes. You can edit or delete votes as needed.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4 mb-4">
            <div className="flex items-center space-x-2">
              <Search className="h-4 w-4 text-gray-500" />
              <Select value={selectedPosition} onValueChange={setSelectedPosition}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filter by position" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Positions</SelectItem>
                  <SelectItem value="President">President</SelectItem>
                  <SelectItem value="Vice President">Vice President</SelectItem>
                  <SelectItem value="Secretary">Secretary</SelectItem>
                  <SelectItem value="Treasurer">Treasurer</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Badge variant="outline">
              {filteredVotes.length} votes shown
            </Badge>
          </div>

          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Voter</TableHead>
                  <TableHead>Matric Number</TableHead>
                  <TableHead>Position</TableHead>
                  <TableHead>Candidate</TableHead>
                  <TableHead>Vote Date</TableHead>
                  <TableHead>Modified By</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredVotes.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                      No votes found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredVotes.map((vote) => (
                    <TableRow key={vote.id}>
                      <TableCell className="font-medium">{vote.voter_name}</TableCell>
                      <TableCell>{vote.voter_matric}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{vote.position}</Badge>
                      </TableCell>
                      <TableCell>{vote.candidate_name}</TableCell>
                      <TableCell>
                        {new Date(vote.voted_at).toLocaleDateString()} {new Date(vote.voted_at).toLocaleTimeString()}
                      </TableCell>
                      <TableCell>
                        {vote.created_by ? (
                          <Badge variant="outline">Admin Modified</Badge>
                        ) : (
                          <span className="text-gray-500">Original</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setEditingVote(vote)}
                          >
                            <Edit className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteVote(vote.id)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Edit Vote Dialog */}
      {editingVote && (
        <EditVoteDialog
          vote={editingVote}
          onClose={() => setEditingVote(null)}
          onVoteUpdated={handleVoteUpdated}
        />
      )}

      {/* Add Vote Dialog */}
      {isAddDialogOpen && (
        <AddVoteDialog
          onClose={() => setIsAddDialogOpen(false)}
          onVoteAdded={handleVoteAdded}
        />
      )}
    </div>
  );
};

export default VoteManagement;
