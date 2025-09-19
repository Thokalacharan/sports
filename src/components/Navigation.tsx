import React from 'react';
import { authAPI, UserProfile } from '../lib/api';
import { LogOut, User, Settings } from 'lucide-react';

interface NavigationProps {
  user: UserProfile;
  onLogout: () => void;
}

function Navigation({ user, onLogout }: NavigationProps) {
  const handleSignOut = async () => {
    try {
      await authAPI.logout();
      onLogout();
    } catch (error) {
      console.error('Error signing out:', error);
      // Force logout on client side even if server request fails
      onLogout();
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 bg-white shadow-sm border-b border-gray-200 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <h1 className="text-xl font-bold text-blue-600">Sports Scheduler</h1>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <User className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-700">{user.fullName}</span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 capitalize">
                {user.role}
              </span>
            </div>

            <button
              onClick={handleSignOut}
              className="flex items-center space-x-1 px-3 py-2 text-sm text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition duration-200"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navigation;