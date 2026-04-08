import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Shield, Vote } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { verifySuperAdminAccess } from '@/lib/super-admin-auth';

const ResultsLogin = () => {
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const checkExistingSession = async () => {
      try {
        const { allowed } = await verifySuperAdminAccess();
        if (allowed) {
          navigate('/admin-results');
          return;
        }
      } catch (error) {
        console.error('Results access check error:', error);
      }

      setIsLoading(false);
    };

    checkExistingSession();
  }, [navigate]);

  const handleLogin = async () => {
    if (!adminEmail || !adminPassword) {
      toast({
        title: 'Error',
        description: 'Please enter your email and password',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);

    try {
      await supabase.auth.signOut();

      const normalizedEmail = adminEmail.trim().toLowerCase();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password: adminPassword,
      });

      if (authError) {
        toast({
          title: 'Login Failed',
          description: 'Invalid credentials for results access',
          variant: 'destructive',
        });
        return;
      }

      const { allowed, reason } = await verifySuperAdminAccess(normalizedEmail);
      if (!allowed) {
        await supabase.auth.signOut();
        toast({
          title: 'Unauthorized',
          description: reason || 'Your account is not authorized for results access.',
          variant: 'destructive',
        });
        return;
      }

      navigate('/admin-results');
      toast({
        title: 'Access Granted',
        description: 'Welcome to the results dashboard.',
      });
    } catch (error) {
      console.error('Results login error:', error);
      toast({
        title: 'Login Failed',
        description: 'An error occurred during results login.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Verifying results access...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-slate-900 to-red-950 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(239,68,68,0.18),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(59,130,246,0.16),transparent_30%)]" />

      <Card className="relative z-10 w-full max-w-md border-0 shadow-2xl bg-white/95 backdrop-blur">
        <CardHeader className="space-y-3 text-center pb-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-600 text-white shadow-lg shadow-red-600/30">
            <Shield className="h-7 w-7" />
          </div>
          <CardTitle className="text-2xl font-bold">Super Admin Results Login</CardTitle>
          <CardDescription>
            Only approved super admin accounts can open the results and analytics page.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="admin-email">Super Admin Email</Label>
            <Input
              id="admin-email"
              type="email"
              value={adminEmail}
              onChange={(e) => setAdminEmail(e.target.value)}
              placeholder="superadmin@school.edu"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="admin-password">Password</Label>
            <Input
              id="admin-password"
              type="password"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              placeholder="Enter your password"
            />
          </div>
          <Button onClick={handleLogin} className="w-full bg-red-600 hover:bg-red-700" disabled={isLoading}>
            {isLoading ? 'Signing in...' : 'Open Results Dashboard'}
          </Button>
          <div className="rounded-lg bg-red-50 px-3 py-2 text-center text-xs text-red-700">
            Results access is restricted to the super admin allowlist configured in your environment.
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ResultsLogin;
