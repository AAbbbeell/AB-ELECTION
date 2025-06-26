
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminCode, setAdminCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleStudentLogin = async () => {
    if (!studentId) {
      toast({
        title: "Error",
        description: "Please enter your matric number",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    try {
      // Check if student exists and is registered
      const { data: student, error } = await supabase
        .from('students')
        .select('*')
        .eq('matric_number', studentId.toUpperCase())
        .single();

      if (error || !student) {
        toast({
          title: "Access Denied",
          description: "Matric number not found. Only registered students can access the voting portal.",
          variant: "destructive"
        });
        return;
      }

      // Store student info in localStorage for the session
      localStorage.setItem('userRole', 'student');
      localStorage.setItem('studentId', student.matric_number);
      localStorage.setItem('studentName', student.name);
      localStorage.setItem('isEligible', student.is_eligible.toString());
      localStorage.setItem('hasVoted', student.has_voted.toString());
      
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

  const handleAdminLogin = () => {
    if (!email || !password || !adminCode) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive"
      });
      return;
    }

    // Mock admin authentication
    if (email === "admin@university.edu" && password === "admin123" && adminCode === "ADMIN2024") {
      localStorage.setItem('userRole', 'admin');
      localStorage.setItem('adminEmail', email);
      navigate('/admin-dashboard');
      toast({
        title: "Admin Login Successful",
        description: "Welcome to the admin panel!"
      });
    } else {
      toast({
        title: "Admin Login Failed",
        description: "Invalid admin credentials",
        variant: "destructive"
      });
    }
  };

  const handleStudentRegister = () => {
    toast({
      title: "Registration Notice",
      description: "Student registration is handled by administrators. Please contact the election committee to register.",
      variant: "default"
    });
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
                <h1 className="text-2xl font-bold text-gray-900">Echo Poll System</h1>
                <p className="text-sm text-gray-500">University Student Elections</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-gray-700">Developed by</p>
              <p className="text-xs text-gray-500">SOYAMA ABEL EMEKU (CSC/23/4383)</p>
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
            <div className="grid md:grid-cols-2 gap-6">
              {/* Student Login */}
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-xl">Student Access</CardTitle>
                  <CardDescription>
                    Enter your matric number to access the voting portal
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="student-id">Matric Number</Label>
                    <Input
                      id="student-id"
                      placeholder="CSC/23/4383"
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      className="uppercase"
                    />
                  </div>
                  <Button 
                    onClick={handleStudentLogin} 
                    className="w-full bg-blue-600 hover:bg-blue-700"
                    disabled={isLoading}
                  >
                    {isLoading ? 'Verifying...' : 'Access Voting Portal'}
                  </Button>
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <p className="text-xs text-blue-700 text-center">
                      <strong>Note:</strong> Only registered students can access the voting portal. 
                      Your matric number must be in the election database.
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Student Registration Info */}
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-xl">Not Registered?</CardTitle>
                  <CardDescription>
                    Information about student registration process
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-sm text-gray-600 space-y-2">
                    <p>Student registration is managed by the election committee.</p>
                    <p>To register for voting:</p>
                    <ul className="list-disc list-inside ml-2 space-y-1">
                      <li>Contact the student affairs office</li>
                      <li>Provide your valid student ID</li>
                      <li>Ensure your fees are up to date</li>
                      <li>Wait for approval notification</li>
                    </ul>
                  </div>
                  <Button onClick={handleStudentRegister} variant="outline" className="w-full">
                    Contact Registration Office
                  </Button>
                </CardContent>
              </Card>
            </div>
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
                    placeholder="admin@university.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="admin-password">Password</Label>
                  <Input
                    id="admin-password"
                    type="password"
                    placeholder="Enter admin password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="admin-code">Admin Code</Label>
                  <Input
                    id="admin-code"
                    type="password"
                    placeholder="Enter admin access code"
                    value={adminCode}
                    onChange={(e) => setAdminCode(e.target.value)}
                  />
                </div>
                <Button onClick={handleAdminLogin} className="w-full bg-red-600 hover:bg-red-700">
                  Admin Login
                </Button>
                <p className="text-xs text-center text-gray-500">
                  Demo: admin@university.edu / admin123 / ADMIN2024
                </p>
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
