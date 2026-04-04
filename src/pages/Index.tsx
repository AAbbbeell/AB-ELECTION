
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Vote, Users, Shield } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

const Index = () => {
  const [studentId, setStudentId] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [studentPassword, setStudentPassword] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const getAdminAllowlist = () => {
    return (import.meta.env.VITE_ADMIN_EMAILS || '')
      .split(',')
      .map((value: string) => value.trim().toLowerCase())
      .filter(Boolean);
  };

  const handleStudentLogin = async () => {
    if (!studentId || !studentEmail || !studentPassword) {
      toast({
        title: "Error",
        description: "Please enter matric number, email, and password",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    try {
      await supabase.auth.signOut();

      const normalizedEmail = studentEmail.trim().toLowerCase();

      const { error: authError } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password: studentPassword,
      });

      if (authError) {
        toast({
          title: "Access Denied",
          description: "Invalid student credentials.",
          variant: "destructive"
        });
        return;
      }

      const { data: student, error } = await supabase
        .from('students')
        .select('*')
        .eq('matric_number', studentId.toUpperCase())
        .eq('email', normalizedEmail)
        .single();

      if (error || !student) {
        await supabase.auth.signOut();
        toast({
          title: "Access Denied",
          description: "Student record not found for the supplied matric number and email.",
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

      const adminAllowlist = getAdminAllowlist();
      if (!adminAllowlist.includes(normalizedEmail)) {
        await supabase.auth.signOut();
        toast({
          title: "Unauthorized",
          description: "Your account is not authorized for admin access.",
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-3">
              <Vote className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">AB ELECTION</h1>
                <p className="text-sm text-gray-500">University Student Elections</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-gray-700">Developed by</p>
              <p className="text-xs text-gray-500">SOYAMA ABEL EMEKU</p>
            </div>
          </div>
        </div>
      </div>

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

        <Tabs defaultValue="student" className="w-full max-w-2xl mx-auto">
          <TabsList className="grid w-full grid-cols-2 mb-8">
            <TabsTrigger value="student" className="flex items-center space-x-2">
              <Users className="h-4 w-4" />
              <span>Student Portal</span>
            </TabsTrigger>
            <TabsTrigger value="admin" className="flex items-center space-x-2">
              <Shield className="h-4 w-4" />
              <span>Admin Portal</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="student">
            <Card className="border-0 shadow-lg max-w-md mx-auto">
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
                  <Label htmlFor="student-email">Student Email</Label>
                  <Input
                    id="student-email"
                    type="email"
                    value={studentEmail}
                    onChange={(e) => setStudentEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="student-password">Password</Label>
                  <Input
                    id="student-password"
                    type="password"
                    value={studentPassword}
                    onChange={(e) => setStudentPassword(e.target.value)}
                  />
                </div>
                <Button 
                  onClick={handleStudentLogin} 
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  disabled={isLoading}
                >
                  {isLoading ? 'Signing in...' : 'Access Voting Portal'}
                </Button>
                <div className="text-center">
                  <Link
                    to="/forgot-password"
                    className="text-sm text-blue-600 hover:text-blue-700 underline"
                  >
                    Forgot your password?
                  </Link>
                </div>
                <div className="bg-blue-50 p-3 rounded-lg">
                  <p className="text-xs text-blue-700 text-center">
                    <strong>Note:</strong> You must use your registered student email and password.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="admin">
            <Card className="border-0 shadow-lg max-w-md mx-auto">
              <CardHeader className="text-center">
                <CardTitle className="text-xl flex items-center justify-center space-x-2">
                  <Shield className="h-5 w-5" />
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
                  <Input
                    id="admin-password"
                    type="password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                  />
                </div>
                <Button onClick={handleAdminLogin} className="w-full bg-red-600 hover:bg-red-700" disabled={isLoading}>
                  {isLoading ? 'Signing in...' : 'Admin Login'}
                </Button>
                <div className="text-center">
                  <Link
                    to="/forgot-password"
                    className="text-sm text-red-600 hover:text-red-700 underline"
                  >
                    Forgot your password?
                  </Link>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Features Section */}
        <div className="mt-16 grid md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Vote className="h-8 w-8 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Secure Voting</h3>
            <p className="text-gray-600">
              One vote per student with verification to prevent double voting
            </p>
          </div>
          <div className="text-center">
            <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Registered Students Only</h3>
            <p className="text-gray-600">
              Only verified and registered students can participate in elections
            </p>
          </div>
          <div className="text-center">
            <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="h-8 w-8 text-purple-600" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Admin Control</h3>
            <p className="text-gray-600">
              Complete management of candidates, voters, and election results
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
