import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Mail, Copy, Download } from 'lucide-react';

interface AuthUser {
  email: string;
  matric_number: string | null;
  created_at: string;
  last_sign_in_at: string | null;
}

const MIGRATION_HINT = 'Auth users RPC is missing. Run latest Supabase migrations.';

const AuthUsersList = () => {
  const [authUsers, setAuthUsers] = useState<AuthUser[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<AuthUser[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const loadAuthUsers = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .rpc('get_authenticated_users');

      if (error) {
        console.error('Error fetching auth users:', error);
        const rpcMissing = error.code === 'PGRST202' || /get_authenticated_users/i.test(error.message);
        toast({
          title: 'Error',
          description: rpcMissing
            ? MIGRATION_HINT
            : `Failed to load authenticated users: ${error.message}`,
          variant: 'destructive',
        });
        return;
      }

      if (data) {
        const normalizedUsers = (data as Array<{ email: string | null; created_at: string; last_sign_in_at: string | null }>)
          .filter((user) => Boolean(user.email))
          .map((user) => ({
            email: user.email as string,
            created_at: user.created_at,
            last_sign_in_at: user.last_sign_in_at,
            matric_number: null as string | null,
          }));

        // Fetch matric numbers for all emails in one query
        const emails = normalizedUsers.map((u) => u.email);
        const { data: students } = await supabase
          .from('students')
          .select('email, matric_number')
          .in('email', emails);

        const matricMap: Record<string, string> = {};
        (students || []).forEach((s) => {
          if (s.email) matricMap[s.email] = s.matric_number;
        });

        const withMatric = normalizedUsers.map((u) => ({
          ...u,
          matric_number: matricMap[u.email] ?? null,
        }));

        setAuthUsers(withMatric);
        setFilteredUsers(withMatric);
      }
    } catch (error) {
      console.error('Error:', error);
      toast({
        title: 'Error',
        description: 'An unexpected error occurred',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAuthUsers();
  }, []);

  useEffect(() => {
    const filtered = authUsers.filter(user =>
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.matric_number || '').toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredUsers(filtered);
  }, [searchTerm, authUsers]);

  const copyAllEmails = () => {
    const emails = authUsers.map(u => u.email).join('\n');
    navigator.clipboard.writeText(emails);
    toast({
      title: 'Copied',
      description: `${authUsers.length} email(s) copied to clipboard`,
    });
  };

  const downloadCsv = () => {
    const headers = 'Email,Matric Number,Created At,Last Signed In At\n';
    const rows = authUsers
      .map(u => `"${u.email}","${u.matric_number || 'N/A'}","${formatDate(u.created_at)}","${formatDate(u.last_sign_in_at)}"`)
      .join('\n');
    const csv = headers + rows;

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `authenticated-users-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);

    toast({
      title: 'Downloaded',
      description: `${authUsers.length} user(s) exported to CSV`,
    });
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleString();
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              Authenticated Users
            </CardTitle>
            <CardDescription>
              Total: {authUsers.length} user{authUsers.length !== 1 ? 's' : ''}
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={copyAllEmails}
              variant="outline"
              size="sm"
              disabled={authUsers.length === 0}
            >
              <Copy className="h-4 w-4 mr-2" />
              Copy All
            </Button>
            <Button
              onClick={downloadCsv}
              variant="outline"
              size="sm"
              disabled={authUsers.length === 0}
            >
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Input
            placeholder="Search by email or matric number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            disabled={isLoading}
          />
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
          </div>
        ) : filteredUsers.length > 0 ? (
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Email</TableHead>
                  <TableHead>Matric Number</TableHead>
                  <TableHead className="text-right">Last Signed In At</TableHead>
                  <TableHead className="text-right">Created At</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user, idx) => (
                  <TableRow key={idx}>
                    <TableCell className="font-medium">{user.email}</TableCell>
                    <TableCell className="text-sm font-mono">
                      {user.matric_number ?? <span className="text-gray-400 italic">—</span>}
                    </TableCell>
                    <TableCell className="text-right text-sm text-gray-500">
                      {formatDate(user.last_sign_in_at)}
                    </TableCell>
                    <TableCell className="text-right text-sm text-gray-500">
                      {formatDate(user.created_at)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="flex items-center justify-center py-8 text-gray-500">
            {searchTerm ? 'No users match your search' : 'No authenticated users yet'}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AuthUsersList;
2fkk;bbvf