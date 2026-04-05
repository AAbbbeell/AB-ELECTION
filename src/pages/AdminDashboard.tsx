
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Vote, Users, User, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useStats } from '@/hooks/use-stats';
import { StatCard } from '@/components/ui/stat-card';
import CandidateManagement from '@/components/CandidateManagement';
import VoterManagement from '@/components/VoterManagement';
import ResultsView from '@/components/ResultsView';
import { STORAGE_KEYS, TOAST_MESSAGES } from '@/constants';
import { supabase } from '@/integrations/supabase/client';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { stats, fetchStats } = useStats();
  const [activeTab, setActiveTab] = useState('voters');
  const [isAuthorizing, setIsAuthorizing] = useState(true);

  const getAdminAllowlist = () => {
    return (import.meta.env.VITE_ADMIN_EMAILS || '')
      .split(',')
      .map((value: string) => value.trim().toLowerCase())
      .filter(Boolean);
  };

  useEffect(() => {
    const verifyAdminAccess = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const email = session?.user?.email?.toLowerCase() || '';
        const adminAllowlist = getAdminAllowlist();

        if (!session || !email || !adminAllowlist.includes(email)) {
          await supabase.auth.signOut();
          Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
          navigate('/');
          return;
        }

        localStorage.setItem(STORAGE_KEYS.USER_ROLE, 'admin');
        localStorage.setItem(STORAGE_KEYS.ADMIN_EMAIL, email);
        fetchStats();
      } finally {
        setIsAuthorizing(false);
      }
    };

    verifyAdminAccess();
  }, [navigate, fetchStats]);

  // Refresh stats when tab changes
  useEffect(() => {
    fetchStats();
  }, [activeTab, fetchStats]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
    navigate('/');
    toast({
      title: 'Logged Out',
      description: TOAST_MESSAGES.SUCCESS.LOGOUT,
    });
  };

  if (isAuthorizing) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Verifying admin access...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <Vote className="h-6 w-6 text-red-600" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
                <p className="text-sm text-gray-500">Election Management System</p>
              </div>
            </div>
            <Button onClick={handleLogout} variant="outline">
              Logout
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <StatCard 
            title="Total Students" 
            value={stats.totalVoters} 
            icon={Users} 
          />
          <StatCard 
            title="Eligible Voters" 
            value={stats.approvedVoters} 
            icon={Check} 
            iconColor="text-green-600"
            valueColor="text-green-600"
          />
          <StatCard 
            title="Not Eligible" 
            value={stats.pendingApproval} 
            icon={User} 
            iconColor="text-red-600"
            valueColor="text-red-600"
          />
          <StatCard 
            title="Candidates" 
            value={stats.totalCandidates} 
            icon={User} 
            iconColor="text-blue-600"
            valueColor="text-blue-600"
          />
          <StatCard 
            title="Votes Cast" 
            value={stats.totalVotes} 
            icon={Vote} 
            iconColor="text-purple-600"
            valueColor="text-purple-600"
          />
        </div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="voters">Student Management</TabsTrigger>
            <TabsTrigger value="candidates">Candidate Management</TabsTrigger>
            <TabsTrigger value="results">Results & Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="voters">
            <VoterManagement onStatsChange={fetchStats} />
          </TabsContent>

          <TabsContent value="candidates">
            <CandidateManagement />
          </TabsContent>


          <TabsContent value="results">
            <ResultsView />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminDashboard;
1