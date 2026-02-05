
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
import { STORAGE_KEYS, USER_ROLES, TOAST_MESSAGES } from '@/constants';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { stats, fetchStats } = useStats();
  const [activeTab, setActiveTab] = useState('voters');

  useEffect(() => {
    const userRole = localStorage.getItem(STORAGE_KEYS.USER_ROLE);
    if (userRole !== USER_ROLES.ADMIN) {
      navigate('/');
      return;
    }
    
    fetchStats();
  }, [navigate, fetchStats]);

  // Refresh stats when tab changes
  useEffect(() => {
    fetchStats();
  }, [activeTab, fetchStats]);

  const handleLogout = () => {
    localStorage.removeItem(STORAGE_KEYS.USER_ROLE);
    localStorage.removeItem(STORAGE_KEYS.ADMIN_EMAIL);
    navigate('/');
    toast({
      title: 'Logged Out',
      description: TOAST_MESSAGES.SUCCESS.LOGOUT,
    });
  };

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
