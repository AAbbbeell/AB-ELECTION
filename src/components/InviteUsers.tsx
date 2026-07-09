import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Mail, Loader2 } from 'lucide-react';

const InviteUsers = () => {
  const { toast } = useToast();
  const [emails, setEmails] = useState('');
  const [isInviting, setIsInviting] = useState(false);
  const [inviteResults, setInviteResults] = useState<
    { email: string; success: boolean; error?: string }[]
  >([]);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email.trim());
  };

  const handleInviteUsers = async () => {
    if (!emails.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter at least one email address.',
        variant: 'destructive',
      });
      return;
    }

    const emailList = emails
      .split('\n')
      .map((e) => e.trim())
      .filter((e) => e.length > 0);

    if (emailList.length === 0) {
      toast({
        title: 'Error',
        description: 'Please enter at least one valid email address.',
        variant: 'destructive',
      });
      return;
    }

    // Validate all emails
    const invalidEmails = emailList.filter((e) => !validateEmail(e));
    if (invalidEmails.length > 0) {
      toast({
        title: 'Invalid Emails',
        description: `These emails are invalid: ${invalidEmails.join(', ')}`,
        variant: 'destructive',
      });
      return;
    }

    setIsInviting(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        toast({
          title: 'Error',
          description: 'You must be logged in to send invitations.',
          variant: 'destructive',
        });
        setIsInviting(false);
        return;
      }

      const response = await supabase.functions.invoke('invite-users', {
        body: { emails: emailList },
      });

      if (response.error) {
        throw response.error;
      }

      const { results } = response.data;
      setInviteResults(results);

      const successCount = results.filter((r: { success: boolean }) => r.success).length;
      const failCount = results.filter((r: { success: boolean }) => !r.success).length;

      if (successCount > 0 && failCount === 0) {
        toast({
          title: 'Success',
          description: `Successfully invited ${successCount} user${successCount !== 1 ? 's' : ''}.`,
        });
        setEmails('');
      } else if (successCount > 0 && failCount > 0) {
        toast({
          title: 'Partial Success',
          description: `Invited ${successCount} user${successCount !== 1 ? 's' : ''}, but ${failCount} failed.`,
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Error',
          description: `Failed to invite all ${failCount} user${failCount !== 1 ? 's' : ''}.`,
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Error inviting users:', error);
      toast({
        title: 'Error',
        description: 'An unexpected error occurred while inviting users.',
        variant: 'destructive',
      });
    } finally {
      setIsInviting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Invite Users
          </CardTitle>
          <CardDescription>
            Send invitation emails to users. They will receive a link to set their password.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="emails">Email Addresses</Label>
            <Textarea
              id="emails"
              placeholder="Enter one email per line&#10;example1@email.com&#10;example2@email.com"
              value={emails}
              onChange={(e) => setEmails(e.target.value)}
              className="min-h-[150px] font-mono text-sm"
              disabled={isInviting}
            />
            <p className="text-xs text-gray-500">
              Enter one email address per line. Users will receive an email with a link to set
              their password.
            </p>
          </div>

          <Button
            onClick={handleInviteUsers}
            disabled={isInviting || !emails.trim()}
            className="w-full bg-blue-600 hover:bg-blue-700"
          >
            {isInviting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Sending Invitations...
              </>
            ) : (
              <>
                <Mail className="h-4 w-4 mr-2" />
                Send Invitations
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {inviteResults.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Invitation Results</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {inviteResults.map((result) => (
                <div
                  key={result.email}
                  className={`p-3 rounded-lg border ${
                    result.success
                      ? 'bg-green-50 border-green-200'
                      : 'bg-red-50 border-red-200'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-sm">{result.email}</p>
                      {result.error && (
                        <p className="text-xs text-gray-600 mt-1">{result.error}</p>
                      )}
                    </div>
                    <span
                      className={`text-xs font-semibold px-2 py-1 rounded ${
                        result.success
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {result.success ? 'Sent' : 'Failed'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default InviteUsers;
