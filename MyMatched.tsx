import React, { useEffect, useState } from 'react';
import { Calendar, MapPin, Users, Clock, CheckCircle, XCircle } from 'lucide-react';
import { Sidebar } from '../components/Sidebar';
import { Match } from '../types';
import { getToken } from '../utils/auth';

export const MyMatches: React.FC = () => {
  const [myMatches, setMyMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalParticipants, setModalParticipants] = useState<any[]>([]);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState('');
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);

  useEffect(() => {
    const fetchMatches = async () => {
      setLoading(true);
      setError('');
      try {
        const token = getToken();
        const res = await fetch('http://localhost:5000/api/matches/user/matches', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          }
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.message || 'Failed to fetch matches');
          setLoading(false);
          return;
        }
        // Combine created and joined matches for display
        const allMatches = [
          ...(data.created_matches || []).map((m: any) => ({ ...m, status: 'upcoming', organizer: 'You' })),
          ...(data.joined_matches || []).map((m: any) => ({ ...m, status: 'upcoming', organizer: m.creator_name || 'Unknown' }))
        ];
        setMyMatches(allMatches);
        setLoading(false);
      } catch (err) {
        setError('Network error');
        setLoading(false);
      }
    };
    fetchMatches();
  }, []);

  const openModal = async (matchId: string) => {
    setShowModal(true);
    setModalParticipants([]);
    setModalLoading(true);
    setModalError('');
    setSelectedMatchId(matchId);
    try {
      const token = getToken();
      const res = await fetch(`http://localhost:5000/api/matches/${matchId}/participants`, {
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        }
      });
      const data = await res.json();
      if (!res.ok) {
        setModalError(data.message || 'Failed to fetch participants');
        setModalLoading(false);
        return;
      }
      setModalParticipants(data.participants || []);
      setModalLoading(false);
    } catch (err) {
      setModalError('Network error');
      setModalLoading(false);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setModalParticipants([]);
    setSelectedMatchId(null);
    setModalError('');
  };

  const upcomingMatches = myMatches.filter(match => match.status === 'upcoming');
  const completedMatches = myMatches.filter(match => match.status === 'completed');
  const cancelledMatches = myMatches.filter(match => match.status === 'cancelled');

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'upcoming':
        return <Clock className="h-5 w-5 text-blue-600" />;
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'cancelled':
        return <XCircle className="h-5 w-5 text-red-600" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const MatchCard: React.FC<{ match: any }> = ({ match }) => {
    // Calculate players_needed
    const playersNeeded = (match.players_required || match.playersNeeded || 0) - (match.current_participants || 0);

    return (
      <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-lg font-semibold text-deep-navy mb-1">
              {match.level_of_game || match.level} Match
            </h3>
            <p className="text-sm text-gray-600">
              {match.organizer === 'You' ? 'Organized by you' : `Organized by ${match.organizer}`}
            </p>
          </div>
          <div className="flex items-center space-x-2">
            {getStatusIcon(match.status)}
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(match.status)}`}>
              {match.status.charAt(0).toUpperCase() + match.status.slice(1)}
            </span>
          </div>
        </div>

        <div className="space-y-3 mb-4">
          <div className="flex items-center text-sm text-deep-navy">
            <Calendar className="h-4 w-4 mr-3 text-ocean-teal" />
            {new Date(match.date_time || match.date).toLocaleDateString()} at {match.date_time ? new Date(match.date_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : match.time}
          </div>
          <div className="flex items-center text-sm text-deep-navy">
            <MapPin className="h-4 w-4 mr-3 text-ocean-teal" />
            {match.location}
          </div>
          <div className="flex items-center text-sm text-deep-navy">
            <Users className="h-4 w-4 mr-3 text-ocean-teal" />
            {playersNeeded > 0
              ? `Players Needed: ${playersNeeded}`
              : <span className="text-green-600 font-semibold">Match Full</span>
            }
          </div>
        </div>

        {match.description && (
          <p className="text-sm text-gray-600 mb-4 p-3 bg-sky-mist rounded-lg">
            {match.description}
          </p>
        )}

        <div className="flex justify-between items-center pt-4 border-t border-gray-200">
          <span className="text-xs text-gray-500">
            Match ID: {match.id}
          </span>
          {match.status === 'upcoming' && (
            <div className="flex space-x-2">
              <button
                className="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                onClick={() => openModal(match.id)}
              >
                View Details
              </button>
              {match.organizer === 'You' && (
                <button className="px-3 py-1 text-xs bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors">
                  Cancel Match
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-ivory-whisper">
      <Sidebar />
      <div className="ml-64 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-deep-navy mb-2">My Matches</h1>
            <p className="text-gray-600">Track all your pickleball matches in one place</p>
          </div>

          {error && <div className="text-red-600 text-center mb-4">{error}</div>}
          {loading ? (
            <div className="text-center py-12">Loading...</div>
          ) : (
            <>
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Upcoming Matches</p>
                      <p className="text-2xl font-bold text-blue-600">{upcomingMatches.length}</p>
                    </div>
                    <Clock className="h-8 w-8 text-blue-600" />
                  </div>
                </div>
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Completed Matches</p>
                      <p className="text-2xl font-bold text-green-600">{completedMatches.length}</p>
                    </div>
                    <CheckCircle className="h-8 w-8 text-green-600" />
                  </div>
                </div>
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Total Matches</p>
                      <p className="text-2xl font-bold text-deep-navy">{myMatches.length}</p>
                    </div>
                    <Users className="h-8 w-8 text-deep-navy" />
                  </div>
                </div>
              </div>

              {/* Upcoming Matches */}
              {upcomingMatches.length > 0 && (
                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-deep-navy mb-4">Upcoming Matches</h2>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {upcomingMatches.map((match) => (
                      <MatchCard key={match.id} match={match} />
                    ))}
                  </div>
                </div>
              )}

              {/* Completed Matches */}
              {completedMatches.length > 0 && (
                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-deep-navy mb-4">Completed Matches</h2>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {completedMatches.map((match) => (
                      <MatchCard key={match.id} match={match} />
                    ))}
                  </div>
                </div>
              )}

              {/* Cancelled Matches */}
              {cancelledMatches.length > 0 && (
                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-deep-navy mb-4">Cancelled Matches</h2>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {cancelledMatches.map((match) => (
                      <MatchCard key={match.id} match={match} />
                    ))}
                  </div>
                </div>
              )}

              {myMatches.length === 0 && (
                <div className="text-center py-12">
                  <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-600 mb-2">No matches yet</h3>
                  <p className="text-gray-500 mb-4">Start by creating or joining your first match</p>
                  <div className="flex justify-center space-x-4">
                    <button className="px-6 py-3 bg-ocean-teal text-white rounded-lg hover:bg-ocean-teal/90 transition-colors" onClick={() => window.location.href='/create-match'}>
                      Create Match
                    </button>
                    <button className="px-6 py-3 border border-ocean-teal text-ocean-teal rounded-lg hover:bg-ocean-teal hover:text-white transition-colors" onClick={() => window.location.href='/join-match'}>
                      Join Match
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
      {/* Modal for participants */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-md relative animate-fade-in">
            <button
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 text-2xl font-bold"
              onClick={closeModal}
              aria-label="Close"
            >
              &times;
            </button>
            <h2 className="text-xl font-bold text-deep-navy mb-4 flex items-center">
              <Users className="h-5 w-5 mr-2 text-ocean-teal" />
              Match Participants
            </h2>
            {modalLoading ? (
              <div className="text-center py-8">Loading...</div>
            ) : modalError ? (
              <div className="text-red-600 text-center mb-4">{modalError}</div>
            ) : modalParticipants.length === 0 ? (
              <div className="text-center text-gray-500">No participants yet.</div>
            ) : (
              <ul className="divide-y divide-gray-200">
                {modalParticipants.map((user) => (
                  <li key={user.id} className="py-3 flex items-center">
                    <span className="font-medium text-deep-navy mr-2">{user.fullname}</span>
                    <span className="text-xs text-gray-500 ml-auto">{user.level_of_game}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
};