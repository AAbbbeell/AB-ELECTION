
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

const Index = () => {
  const [studentId, setStudentId] = useState('');
  const [studentPassword, setStudentPassword] = useState('');
  const [showStudentPassword, setShowStudentPassword] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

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
        console.warn('Student login blocked at matric lookup stage.', {
          matric: normalizedMatric,
          hasRpcError: Boolean(studentEmailError),
        });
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
        console.warn('Student login blocked at auth stage.', {
          matric: normalizedMatric,
          email: normalizedEmail,
          authCode: authError.code,
        });
        toast({
          title: "Access Denied",
          description: genericStudentAuthError,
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
        console.warn('Student login blocked at profile verification stage.', {
          matric: normalizedMatric,
          email: normalizedEmail,
          hasProfileError: Boolean(error),
        });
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
      
      navigate('/voter-dashboard');
      toast({
        title: "Login Successful",
        description: `Welcome ${student.name}!`
      });
    } catch (error) {
      console.error('Login error:', error);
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
        toast({
          title: "Admin Login Failed",
          description: "Invalid admin credentials",
          variant: "destructive"
        });
        return;
      }

      const { allowed, reason } = await verifyAdminAccess(normalizedEmail);
      if (!allowed) {
        await supabase.auth.signOut();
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
      console.error('Admin login error:', error);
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
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-cyan-50 to-amber-50">
      <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-cyan-200/50 blur-3xl" />
      <div className="pointer-events-none absolute top-24 -right-24 h-80 w-80 rounded-full bg-amber-200/50 blur-3xl" />

      <header className="relative border-b border-slate-200/70 bg-white/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-slate-900 text-white shadow-sm">
              <Vote className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">AB ELECTION</h1>
              <p className="text-xs text-slate-500 sm:text-sm">University Student Elections</p>
            </div>
          </div>
          <div className="hidden text-right sm:block">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Developed by</p>
            <p className="text-sm font-semibold text-slate-700">SOYAMA ABEL EMEKU</p>
          </div>
        </div>
      </header>

      <main className="relative mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <section className="grid items-start gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-white px-3 py-1 text-xs font-semibold uppercase tracking-wide text-cyan-700 shadow-sm">
              <Shield className="h-3.5 w-3.5" />
              Secure Campus Voting
            </div>

            <div className="space-y-4">
              <h2 className="max-w-xl text-4xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-5xl">
                A cleaner way to run student elections.
              </h2>
              <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Transparent voting, role-based access, and straightforward management for your student government process.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Security</p>
                <p className="mt-2 text-sm text-slate-700">One authenticated vote per eligible student.</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Administration</p>
                <p className="mt-2 text-sm text-slate-700">Quick oversight of candidates, voters, and results.</p>
              </div>
            </div>
          </div>

          <Card className="border-slate-200/80 bg-white/95 shadow-xl shadow-slate-200/70 backdrop-blur">
            <CardHeader className="pb-3">
              <CardTitle className="text-2xl tracking-tight text-slate-900">Portal Access</CardTitle>
              <CardDescription className="text-slate-600">
                Sign in as a student or election administrator.
              </CardDescription>
            </CardHeader>

            <CardContent>
              <Tabs defaultValue="student" className="w-full">
                <TabsList className="mb-6 grid h-auto w-full grid-cols-2 rounded-xl bg-slate-100 p-1">
                  <TabsTrigger value="student" className="flex items-center gap-2 rounded-lg text-slate-700 data-[state=active]:bg-white data-[state=active]:text-slate-900">
                    <Users className="h-4 w-4" />
                    Student
                  </TabsTrigger>
                  <TabsTrigger value="admin" className="flex items-center gap-2 rounded-lg text-slate-700 data-[state=active]:bg-white data-[state=active]:text-slate-900">
                    <Shield className="h-4 w-4" />
                    Admin
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="student" className="mt-0">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="student-id">Matric Number</Label>
                      <Input
                        id="student-id"
                        value={studentId}
                        onChange={(e) => setStudentId(e.target.value)}
                        className="uppercase"
                        placeholder="e.g. ABU/CSC/22/001"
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
                          className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 hover:text-slate-700"
                          aria-label={showStudentPassword ? 'Hide password' : 'Show password'}
                        >
                          {showStudentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    <Button
                      onClick={handleStudentLogin}
                      className="w-full bg-cyan-700 text-white hover:bg-cyan-800"
                      disabled={isLoading}
                    >
                      {isLoading ? 'Signing in...' : 'Access Voting Portal'}
                    </Button>

                    <div className="text-center">
                      <Link to="/forgot-password" className="text-sm font-medium text-cyan-700 underline-offset-4 hover:underline">
                        Forgot your password?
                      </Link>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="admin" className="mt-0">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="admin-email">Admin Email</Label>
                      <Input
                        id="admin-email"
                        type="email"
                        value={adminEmail}
                        onChange={(e) => setAdminEmail(e.target.value)}
                        placeholder="name@school.edu"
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
                          className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 hover:text-slate-700"
                          aria-label={showAdminPassword ? 'Hide password' : 'Show password'}
                        >
                          {showAdminPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    <Button
                      onClick={handleAdminLogin}
                      className="w-full bg-slate-900 text-white hover:bg-slate-800"
                      disabled={isLoading}
                    >
                      {isLoading ? 'Signing in...' : 'Admin Login'}
                    </Button>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </section>

        <section className="mt-10 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-sm">
            <div className="mb-3 inline-flex rounded-lg bg-cyan-100 p-2 text-cyan-700">
              <Vote className="h-5 w-5" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">Secure Voting</h3>
            <p className="mt-1 text-sm text-slate-600">One vote per student with strong verification checks.</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-sm">
            <div className="mb-3 inline-flex rounded-lg bg-emerald-100 p-2 text-emerald-700">
              <Users className="h-5 w-5" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">Verified Access</h3>
            <p className="mt-1 text-sm text-slate-600">Only registered and eligible students can participate.</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-sm">
            <div className="mb-3 inline-flex rounded-lg bg-amber-100 p-2 text-amber-700">
              <Shield className="h-5 w-5" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">Full Admin Control</h3>
            <p className="mt-1 text-sm text-slate-600">Manage candidates, monitor ballots, and publish outcomes.</p>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Index;
