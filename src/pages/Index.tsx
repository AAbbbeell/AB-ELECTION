
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Vote, Users, Shield, Eye, EyeOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes

const Index = () => {
  const [studentId, setStudentId] = useState('');
  const [studentPassword, setStudentPassword] = useState('');
  const [showStudentPassword, setShowStudentPassword] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  const checkRateLimit = (): boolean => {
    if (lockedUntil && Date.now() < lockedUntil) {
      const waitSec = Math.ceil((lockedUntil - Date.now()) / 1000);
      toast({
        title: "Too Many Attempts",
        description: `Account temporarily locked. Try again in ${waitSec} seconds.`,
        variant: "destructive"
      });
      return false;
    }
    return true;
  };

  const recordFailedAttempt = () => {
    const newAttempts = loginAttempts + 1;
    setLoginAttempts(newAttempts);
    if (newAttempts >= MAX_LOGIN_ATTEMPTS) {
      setLockedUntil(Date.now() + LOCKOUT_DURATION_MS);
      setLoginAttempts(0);
    }
  };

  const getAdminAllowlist = () => {
    return (import.meta.env.VITE_ADMIN_EMAILS || '')
      .split(',')
      .map((value: string) => value.trim().toLowerCase())
      .filter(Boolean);
  };

  const verifyAdminAccess = async (email: string): Promise<{ allowed: boolean; reason?: string }> => {
    const adminAllowlist = getAdminAllowlist();
    if (!adminAllowlist.includes(email)) {
      return { allowed: false, reason: 'This email is not in the admin allowlist.' };
    }

    const { data: authUser, error: authUserError } = await supabase.auth.getUser();
    if (authUserError || !authUser.user?.email) {
      return { allowed: false, reason: 'Supabase Auth session could not be verified.' };
    }

    if (authUser.user.email.trim().toLowerCase() !== email) {
      return { allowed: false, reason: 'The signed-in Auth email does not match the admin email entered.' };
    }

    const { data: isAllowed, error: adminTableError } = await supabase.rpc('is_admin_email_allowed', {
      target_email: email,
    });

    if (adminTableError) {
      console.error('Admin table verification error:', adminTableError);
      return { allowed: false, reason: 'Could not verify admin table membership.' };
    }

    if (!isAllowed) {
      return { allowed: false, reason: 'This email is not present in the admin table.' };
    }

    return { allowed: true };
  };

  const handleStudentLogin = async () => {
    if (!checkRateLimit()) return;
    if (!studentId || !studentPassword) {
      toast({
        title: "Error",
        description: "Please enter matric number and password",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    try {
      await supabase.auth.signOut();
      const normalizedMatric = studentId.trim().toUpperCase();
      const genericStudentAuthError = 'Invalid matric number or password.';

      const { data: studentEmail, error: studentEmailError } = await supabase.rpc('get_student_email_by_matric', {
        matric_input: normalizedMatric,
      });

      if (studentEmailError || !studentEmail) {
        recordFailedAttempt();
        toast({
          title: "Access Denied",
          description: genericStudentAuthError,
          variant: "destructive"
        });
        return;
      }

      const normalizedEmail = studentEmail.trim().toLowerCase();

      const { error: authError } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password: studentPassword,
      });

      if (authError) {
        recordFailedAttempt();
        toast({
          variant: "destructive"
        });
        return;
      }

      const { data: student, error } = await supabase
        .from('students')
        .select('*')
        .eq('matric_number', normalizedMatric)
        .eq('email', normalizedEmail)
        .single();

      if (error || !student) {
        await supabase.auth.signOut();
        recordFailedAttempt();
        toast({
          title: "Access Denied",
          description: genericStudentAuthError,
          variant: "destructive"
        });
        return;
      }

      localStorage.setItem('userRole', 'student');
      localStorage.setItem('studentId', student.matric_number);
      localStorage.setItem('studentName', student.name);
      localStorage.setItem('isEligible', student.is_eligible.toString());
      
      setLoginAttempts(0);
      setLockedUntil(null);
      navigate('/voter-dashboard');
      toast({
        title: "Login Successful",
        description: `Welcome ${student.name}!`
      });
    } catch (error) {
      recordFailedAttempt();
      toast({
        title: "Login Failed",
        description: "An error occurred. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdminLogin = async () => {
    if (!checkRateLimit()) return;
    if (!adminEmail || !adminPassword) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive"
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
        recordFailedAttempt();
        toast({
          description: "Invalid admin credentials",
          variant: "destructive"
        });
        return;
      }

      const { allowed, reason } = await verifyAdminAccess(normalizedEmail);
      if (!allowed) {
        await supabase.auth.signOut();
        recordFailedAttempt();
        toast({
          title: "Unauthorized",
          description: reason || "Your account is not authorized for admin access.",
          variant: "destructive"
        });
        return;
      }

      localStorage.setItem('userRole', 'admin');
      localStorage.setItem('adminEmail', normalizedEmail);
      navigate('/admin-dashboard');
      toast({
        title: "Admin Login Successful",
        description: "Welcome to the admin panel!"
      });
    } catch (error) {
      toast({
        title: "Admin Login Failed",
        description: "An error occurred during admin login.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100">

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Welcome to the Student Election Portal
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Secure, transparent, and efficient voting system for university student government elections.
          </p>
        </div>

        <Tabs defaultValue="student" className="w-full max-w-md mx-auto">
          <TabsList className="grid w-full grid-cols-2 mb-8">
            <TabsTrigger value="student" className="flex items-center space-x-2">
              <Users className="h-4 w-4" />
              <span>Student</span>
            </TabsTrigger>
            <TabsTrigger value="admin" className="flex items-center space-x-2">
              <Shield className="h-4 w-4" />
              <span>Admin</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="student">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-xl">Student Access</CardTitle>
                <CardDescription>
                  Sign in with your student credentials to access voting
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="student-id">Matric Number</Label>
                  <Input
                    id="student-id"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    className="uppercase"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="student-password">Password</Label>
                  <div className="relative">
                    <Input
                      id="student-password"
                      type={showStudentPassword ? 'text' : 'password'}
                      value={studentPassword}
                      onChange={(e) => setStudentPassword(e.target.value)}
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowStudentPassword((prev) => !prev)}
                      className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500 hover:text-gray-700"
                      aria-label={showStudentPassword ? 'Hide password' : 'Show password'}
                    >
                      {showStudentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <Button 
                  onClick={handleStudentLogin} 
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  disabled={isLoading}
                >
                  {isLoading ? 'Signing in...' : 'Access Voting Portal'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="admin">
            <Card className="border-0 shadow-lg">
              <CardHeader className="">
                <CardTitle className="text-xl flex  space-x-2">
                  <span>Admin Access</span>
                </CardTitle>
                <CardDescription>
                  Secure access for election administrators
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="admin-email">Admin Email</Label>
                  <Input
                    id="admin-email"
                    type="email"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="admin-password">Password</Label>
                  <div className="relative">
                    <Input
                      id="admin-password"
                      type={showAdminPassword ? 'text' : 'password'}
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAdminPassword((prev) => !prev)}
                      className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500 hover:text-gray-700"
                      aria-label={showAdminPassword ? 'Hide password' : 'Show password'}
                    >
                      {showAdminPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <Button onClick={handleAdminLogin} className="w-full bg-red-600 hover:bg-red-700" disabled={isLoading}>
                  {isLoading ? 'Signing in...' : 'Admin Login'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

      </div>
    </div>
  );
};

export default Index;
12345