
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Vote, Users, Shield } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const Index = () => {
  const [studentId, setStudentId] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminCode, setAdminCode] = useState('');
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleStudentLogin = () => {
    if (!studentId || !password) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive"
      });
      return;
    }

    // Mock authentication - in real app, this would validate against backend
    if (studentId === "CSC/23/4383" && password === "student123") {
      localStorage.setItem('userRole', 'student');
      localStorage.setItem('studentId', studentId);
      navigate('/voter-dashboard');
      toast({
        title: "Login Successful",
        description: "Welcome to the voting system!"
      });
    } else {
      toast({
        title: "Login Failed",
        description: "Invalid credentials",
        variant: "destructive"
      });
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
    if (!studentId || !email || !password) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive"
      });
      return;
    }

    // Mock registration
    toast({
      title: "Registration Successful",
      description: "Your account has been created and is pending approval."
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
                  <CardTitle className="text-xl">Student Login</CardTitle>
                  <CardDescription>
                    Access your voting portal with your student credentials
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="student-id">Student ID</Label>
                    <Input
                      id="student-id"
                      placeholder="CSC/23/4383"
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="student-password">Password</Label>
                    <Input
                      id="student-password"
                      type="password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                  <Button onClick={handleStudentLogin} className="w-full bg-blue-600 hover:bg-blue-700">
                    Login to Vote
                  </Button>
                  <p className="text-xs text-center text-gray-500">
                    Demo credentials: CSC/23/4383 / student123
                  </p>
                </CardContent>
              </Card>

              {/* Student Registration */}
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-xl">Student Registration</CardTitle>
                  <CardDescription>
                    Register for the first time with your student information
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="reg-student-id">Student ID</Label>
                    <Input
                      id="reg-student-id"
                      placeholder="CSC/23/4383"
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reg-email">University Email</Label>
                    <Input
                      id="reg-email"
                      type="email"
                      placeholder="student@university.edu"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reg-password">Password</Label>
                    <Input
                      id="reg-password"
                      type="password"
                      placeholder="Create a password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                  <Button onClick={handleStudentRegister} variant="outline" className="w-full">
                    Register Account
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
            <h3 className="text-lg font-semibold mb-2">Real-time Results</h3>
            <p className="text-gray-600">
              Live vote counting and instant feedback on voting status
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
