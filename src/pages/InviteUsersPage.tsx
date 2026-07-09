import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import InviteUsers from '@/components/InviteUsers';
import { useSessionTimeout } from '@/hooks/use-session-timeout';

const InviteUsersPage = () => {
  const navigate = useNavigate();
  useSessionTimeout();

  useEffect(() => {
    // Check if user is admin
    const userRole = localStorage.getItem('userRole');
    if (userRole !== 'admin') {
      navigate('/');
    }
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">AB ELECTION</h1>
          <p className="text-gray-600">Invite Users to the Platform</p>
        </div>
        <InviteUsers />
      </div>
    </div>
  );
};

export default InviteUsersPage;
