import React, { useState, useEffect } from 'react';
import { authAPI, UserProfile } from './lib/api';
import AuthForm from './components/AuthForm';
import AdminDashboard from './components/AdminDashboard';
import PlayerDashboard from './components/PlayerDashboard';
import Navigation from './components/Navigation';

function App() {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const response = await authAPI.getCurrentUser();
      setUserProfile(response.user);
    } catch (error) {
      // User is not authenticated
      setUserProfile(null);
      setError(null);
    } finally {
      setLoading(false);
    }
  };

  const handleAuthSuccess = (user: UserProfile) => {
    setUserProfile(user);
    setError(null);
  };

  const handleLogout = () => {
    setUserProfile(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!userProfile) {
    return (
      <AuthForm 
        onSuccess={handleAuthSuccess}
        error={error}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation user={userProfile} onLogout={handleLogout} />
      <main className="pt-16">
        {userProfile.role === 'admin' || userProfile.role === 'publisher' ? (
          <AdminDashboard user={userProfile} />
        ) : (
          <PlayerDashboard user={userProfile} />
        )}
      </main>
    </div>
   
  );
}

export default App;