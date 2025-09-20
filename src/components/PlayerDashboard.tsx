import { useState, useEffect, useCallback } from 'react';
import { sessionsAPI, UserProfile, Session } from '../lib/api';
import { Calendar, Clock, MapPin, Users, Trophy, X } from 'lucide-react';

interface PlayerDashboardProps {
  user: UserProfile;
}

function PlayerDashboard({ user }: PlayerDashboardProps) {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [sessionToCancel, setSessionToCancel] = useState<Session | null>(null);

  const fetchSessions = useCallback(async () => {
    try {
      const sessionsData = await sessionsAPI.getAll();
      
      // Add dummy sessions for demonstration
      const dummySessions: Session[] = [
        {
          _id: 'dummy1',
          sport: { _id: 'dummy-sport-1', name: 'Football', description: 'Soccer football' },
          sportName: 'Football',
          scheduledDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 2 days from now
          scheduledTime: '18:00',
          location: 'Central Park Field',
          maxPlayers: 10,
          participants: [
            { _id: user.id, fullName: user.fullName, email: user.email }
          ],
          currentPlayers: 1,
          status: 'open',
          isJoined: true,
          createdBy: { _id: 'other-user-1', fullName: 'John Smith', email: 'john@example.com' },
          createdAt: new Date().toISOString()
        },
        {
          _id: 'dummy2',
          sport: { _id: 'dummy-sport-2', name: 'Basketball', description: 'Basketball sport' },
          sportName: 'Basketball',
          scheduledDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 3 days from now
          scheduledTime: '19:30',
          location: 'Sports Complex Court',
          maxPlayers: 8,
          participants: [],
          currentPlayers: 0,
          status: 'open',
          isJoined: false,
          createdBy: { _id: user.id, fullName: user.fullName, email: user.email },
          createdAt: new Date().toISOString()
        },
        {
          _id: 'dummy3',
          sport: { _id: 'dummy-sport-3', name: 'Tennis', description: 'Tennis sport' },
          sportName: 'Tennis',
          scheduledDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 5 days from now
          scheduledTime: '16:00',
          location: 'Tennis Club Courts',
          maxPlayers: 4,
          participants: [
            { _id: 'other-user-2', fullName: 'Sarah Johnson', email: 'sarah@example.com' },
            { _id: 'other-user-3', fullName: 'Mike Wilson', email: 'mike@example.com' }
          ],
          currentPlayers: 2,
          status: 'open',
          isJoined: false,
          createdBy: { _id: 'other-user-4', fullName: 'Emma Davis', email: 'emma@example.com' },
          createdAt: new Date().toISOString()
        },
        {
          _id: 'dummy4',
          sport: { _id: 'dummy-sport-4', name: 'Volleyball', description: 'Volleyball sport' },
          sportName: 'Volleyball',
          scheduledDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 7 days from now
          scheduledTime: '20:00',
          location: 'Beach Volleyball Court',
          maxPlayers: 12,
          participants: [
            { _id: user.id, fullName: user.fullName, email: user.email },
            { _id: 'other-user-5', fullName: 'Alex Brown', email: 'alex@example.com' },
            { _id: 'other-user-6', fullName: 'Lisa Garcia', email: 'lisa@example.com' }
          ],
          currentPlayers: 3,
          status: 'open',
          isJoined: true,
          createdBy: { _id: user.id, fullName: user.fullName, email: user.email },
          createdAt: new Date().toISOString()
        }
      ];
      
      // Combine real sessions with dummy sessions
      const allSessions = [...sessionsData, ...dummySessions];
      setSessions(allSessions);
    } catch (error) {
      console.error('Error fetching sessions:', error);
      setError('Failed to load sessions');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const handleJoinSession = async (sessionId: string) => {
    try {
      // Check if it's a dummy session
      if (sessionId.startsWith('dummy')) {
        // For dummy sessions, just update the local state
        setSessions(prevSessions => 
          prevSessions.map(session => 
            session._id === sessionId 
              ? { 
                  ...session, 
                  isJoined: true, 
                  participants: [...session.participants, { _id: user.id, fullName: user.fullName, email: user.email }],
                  currentPlayers: session.currentPlayers + 1
                }
              : session
          )
        );
      } else {
        await sessionsAPI.join(sessionId);
        fetchSessions(); // Refresh sessions
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error 
        ? error.message 
        : 'Failed to join session';
      setError(errorMessage);
    }
  };

  const handleLeaveSession = async (sessionId: string) => {
    try {
      // Check if it's a dummy session
      if (sessionId.startsWith('dummy')) {
        // For dummy sessions, just update the local state
        setSessions(prevSessions => 
          prevSessions.map(session => 
            session._id === sessionId 
              ? { 
                  ...session, 
                  isJoined: false, 
                  participants: session.participants.filter(p => p._id !== user.id),
                  currentPlayers: session.currentPlayers - 1
                }
              : session
          )
        );
      } else {
        await sessionsAPI.leave(sessionId);
        fetchSessions(); // Refresh sessions
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error 
        ? error.message 
        : 'Failed to leave session';
      setError(errorMessage);
    }
  };

  const handleCancelSession = async () => {
    if (!sessionToCancel) return;
    
    try {
      // Check if it's a dummy session
      if (sessionToCancel._id.startsWith('dummy')) {
        // For dummy sessions, just update the local state
        setSessions(prevSessions => 
          prevSessions.map(session => 
            session._id === sessionToCancel._id 
              ? { 
                  ...session, 
                  status: 'cancelled',
                  cancellationReason: cancelReason,
                  cancelledAt: new Date().toISOString()
                }
              : session
          )
        );
      } else {
        await sessionsAPI.cancel(sessionToCancel._id, cancelReason);
        fetchSessions(); // Refresh sessions
      }
      
      setShowCancelModal(false);
      setCancelReason('');
      setSessionToCancel(null);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error 
        ? error.message 
        : 'Failed to cancel session';
      setError(errorMessage);
    }
  };

  const openCancelModal = (session: Session) => {
    setSessionToCancel(session);
    setShowCancelModal(true);
  };

  // Filter sessions to show only future sessions
  const futureSessions = sessions.filter(session => {
    const sessionDateTime = new Date(`${session.scheduledDate}T${session.scheduledTime}`);
    return sessionDateTime > new Date();
  });

  // Separate sessions by status and user participation
  const mySessions = futureSessions.filter(session => 
    session.createdBy._id === user.id || session.isJoined
  );
  const availableSessions = futureSessions.filter(session => 
    session.createdBy._id !== user.id && !session.isJoined && session.status === 'open'
  );


  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Welcome, {user.fullName}!</h1>
        <p className="text-gray-600 mt-2">Browse and join sports sessions</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700">{error}</p>
          <button
            onClick={() => setError(null)}
            className="mt-2 text-red-600 hover:text-red-800 text-sm"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* My Sessions */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">My Sessions</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {mySessions.map((session) => (
          <div key={session._id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition duration-200">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-2">
                <Trophy className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-semibold text-gray-900">{session.sportName}</h3>
              </div>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
                session.status === 'open' ? 'bg-green-100 text-green-800' :
                session.status === 'full' ? 'bg-orange-100 text-orange-800' :
                'bg-red-100 text-red-800'
              }`}>
                {session.status}
              </span>
            </div>

            <div className="space-y-3 mb-4">
              <div className="flex items-center text-sm text-gray-600">
                <Calendar className="w-4 h-4 mr-2" />
                <span>{new Date(session.scheduledDate).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <Clock className="w-4 h-4 mr-2" />
                <span>{session.scheduledTime}</span>
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <MapPin className="w-4 h-4 mr-2" />
                <span>{session.location}</span>
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <Users className="w-4 h-4 mr-2" />
                <span>{session.currentPlayers}/{session.maxPlayers} players</span>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-200">
              {session.createdBy._id === user.id ? (
                // Session creator actions
                <div className="space-y-2">
                  {session.status === 'cancelled' ? (
                    <div className="text-center">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        <X className="w-3 h-3 mr-1" />
                        Cancelled
                      </span>
                      {session.cancellationReason && (
                        <p className="text-xs text-gray-500 mt-1">Reason: {session.cancellationReason}</p>
                      )}
                    </div>
                  ) : (
                    <button
                      onClick={() => openCancelModal(session)}
                      className="w-full bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 transition duration-200"
                    >
                      Cancel Session
                    </button>
                  )}
                </div>
              ) : (
                // Participant actions
                <div>
                  {session.isJoined ? (
                    <button
                      onClick={() => handleLeaveSession(session._id)}
                      className="w-full bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 transition duration-200"
                    >
                      Leave Session
                    </button>
                  ) : (
                    <button
                      onClick={() => handleJoinSession(session._id)}
                      disabled={session.status !== 'open'}
                      className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {session.status === 'open' ? 'Join Session' : 'Session Full'}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
        </div>
        {mySessions.length === 0 && (
          <div className="text-center py-8">
            <Trophy className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-600">You haven't joined or created any sessions yet.</p>
          </div>
        )}
      </div>

      {/* Available Sessions */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Available Sessions</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {availableSessions.map((session) => (
            <div key={session._id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition duration-200">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <Trophy className="w-5 h-5 text-blue-600" />
                  <h3 className="text-lg font-semibold text-gray-900">{session.sportName}</h3>
                </div>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
                  session.status === 'open' ? 'bg-green-100 text-green-800' :
                  session.status === 'full' ? 'bg-orange-100 text-orange-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {session.status}
                </span>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex items-center text-sm text-gray-600">
                  <Calendar className="w-4 h-4 mr-2" />
                  <span>{new Date(session.scheduledDate).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Clock className="w-4 h-4 mr-2" />
                  <span>{session.scheduledTime}</span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <MapPin className="w-4 h-4 mr-2" />
                  <span>{session.location}</span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Users className="w-4 h-4 mr-2" />
                  <span>{session.currentPlayers}/{session.maxPlayers} players</span>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200">
                <button
                  onClick={() => handleJoinSession(session._id)}
                  disabled={session.status !== 'open'}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {session.status === 'open' ? 'Join Session' : 'Session Full'}
                </button>
              </div>
            </div>
          ))}
        </div>
        {availableSessions.length === 0 && (
          <div className="text-center py-8">
            <Trophy className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-600">No available sessions at the moment.</p>
          </div>
        )}
      </div>

      {/* Cancel Session Modal */}
      {showCancelModal && sessionToCancel && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Cancel Session</h2>
              <button
                onClick={() => setShowCancelModal(false)}
                className="text-gray-400 hover:text-gray-600 transition duration-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-4">
              <p className="text-gray-700 mb-2">
                Are you sure you want to cancel the <strong>{sessionToCancel.sportName}</strong> session?
              </p>
              <p className="text-sm text-gray-500 mb-4">
                This action will notify all participants and cannot be undone.
              </p>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reason for cancellation (optional)
              </label>
              <textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                placeholder="Enter reason for cancellation..."
                rows={3}
              />
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => setShowCancelModal(false)}
                className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition duration-200"
              >
                Keep Session
              </button>
              <button
                onClick={handleCancelSession}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition duration-200"
              >
                Cancel Session
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PlayerDashboard;