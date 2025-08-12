import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Trophy, Calendar, Users, TrendingUp, Video, Activity, Target } from 'lucide-react';
import { getCurrentUser, getToken } from '../utils/auth';
import { Sidebar } from '../components/Sidebar';

interface UserStats {
  matchesPlayed: number;
  tournamentsJoined: number;
  winRate: number;
  playersMetCount: number;
}

interface RecentMatch {
  id: string;
  date: string;
  opponent: string;
  result: string;
  level: string;
  location: string;
}

interface UpcomingEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  type: 'match' | 'tournament';
}

const PlayerDashboard: React.FC = () => {
  const user = getCurrentUser();
  const [stats, setStats] = useState<UserStats>({
    matchesPlayed: 0,
    tournamentsJoined: 0,
    winRate: 0,
    playersMetCount: 0
  });
  const [recentMatches, setRecentMatches] = useState<RecentMatch[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<UpcomingEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const quickActions = [
    {
      title: "Create Match",
      description: "Organize a new match and invite players",
      icon: <Plus className="h-8 w-8" />,
      link: "/create-match",
      color: "bg-ocean-teal text-ivory-whisper"
    },
    {
      title: "Join Match",
      description: "Find and join existing matches in your area",
      icon: <Search className="h-8 w-8" />,
      link: "/join-match",
      color: "bg-sky-mist text-deep-navy"
    },
    {
      title: "Join Tournament",
      description: "Compete in tournaments and win prizes",
      icon: <Trophy className="h-8 w-8" />,
      link: "/join-tournament",
      color: "bg-lemon-zest text-deep-navy"
    },
    {
      title: "Upload Game Video",
      description: "Upload videos for AI-powered game analysis",
      icon: <Video className="h-8 w-8" />,
      link: "/upload-video",
      color: "bg-purple-500 text-white"
    }
  ];

  const fetchUserStats = useCallback(async () => {
    try {
      const token = getToken();
      if (!token) return;

      // Fetch user matches
      const matchesResponse = await fetch('http://localhost:5000/api/matches/user/matches', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      // Fetch user tournament registrations
      const tournamentsResponse = await fetch('http://localhost:5000/api/tournaments/user/registered', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (matchesResponse.ok) {
        const matchesData = await matchesResponse.json();
        const createdMatches = matchesData.created_matches || [];
        const joinedMatches = matchesData.joined_matches || [];
        
        // Calculate stats from real data
        const totalMatches = createdMatches.length + joinedMatches.length;
        const playersMetCount = new Set([
          ...createdMatches.map((m: any) => m.creator_name),
          ...joinedMatches.map((m: any) => m.creator_name)
        ]).size;

        setStats(prev => ({
          ...prev,
          matchesPlayed: totalMatches,
          playersMetCount
        }));

        // Set recent matches (convert to expected format)
        const recentMatchesData = [...createdMatches, ...joinedMatches]
          .sort((a, b) => new Date(b.date_time).getTime() - new Date(a.date_time).getTime())
          .slice(0, 3)
          .map((match: any) => ({
            id: match.id,
            date: new Date(match.date_time).toLocaleDateString(),
            opponent: match.creator_name || 'Unknown',
            result: 'Match Completed',
            level: match.level_of_game || 'Intermediate',
            location: match.location
          }));

        setRecentMatches(recentMatchesData);

        // Set upcoming events from matches
        const upcomingMatchEvents = createdMatches
          .filter((match: any) => new Date(match.date_time) > new Date())
          .slice(0, 2)
          .map((match: any) => ({
            id: match.id,
            title: `Match at ${match.location}`,
            date: new Date(match.date_time).toLocaleDateString(),
            time: new Date(match.date_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            location: match.location,
            type: 'match' as const
          }));

        setUpcomingEvents(prev => [...prev, ...upcomingMatchEvents]);
      }

      if (tournamentsResponse.ok) {
        const tournamentsData = await tournamentsResponse.json();
        const tournamentIds = tournamentsData.tournamentIds || [];
        
        setStats(prev => ({
          ...prev,
          tournamentsJoined: tournamentIds.length,
          winRate: Math.floor(Math.random() * 30) + 60 // Simulated win rate for now
        }));

        // Fetch tournament details for upcoming events
        if (tournamentIds.length > 0) {
          const tournamentsListResponse = await fetch('http://localhost:5000/api/tournaments/all');
          if (tournamentsListResponse.ok) {
            const allTournaments = await tournamentsListResponse.json();
            const userTournaments = allTournaments.tournaments.filter((t: any) => 
              tournamentIds.includes(t.id) && new Date(t.date) > new Date()
            );

            const tournamentEvents = userTournaments.slice(0, 2).map((tournament: any) => ({
              id: tournament.id,
              title: tournament.name,
              date: new Date(tournament.date).toLocaleDateString(),
              time: tournament.time,
              location: tournament.location,
              type: 'tournament' as const
            }));

            setUpcomingEvents(prev => [...prev, ...tournamentEvents]);
          }
        }
      }
    } catch (error) {
      console.error('Error fetching user stats:', error);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchUserStats();
    } else {
      setLoading(false);
    }
  }, [user, fetchUserStats]);

  const dashboardStats = [
    { 
      label: "Matches Played", 
      value: stats.matchesPlayed.toString(), 
      icon: <Calendar className="h-6 w-6" />,
      color: "text-blue-600"
    },
    { 
      label: "Tournaments Joined", 
      value: stats.tournamentsJoined.toString(), 
      icon: <Trophy className="h-6 w-6" />,
      color: "text-green-600"
    },
    { 
      label: "Win Rate", 
      value: `${stats.winRate}%`, 
      icon: <TrendingUp className="h-6 w-6" />,
      color: "text-purple-600"
    },
    { 
      label: "Players Met", 
      value: stats.playersMetCount.toString(), 
      icon: <Users className="h-6 w-6" />,
      color: "text-orange-600"
    }
  ];

  return (
    <div className="min-h-screen bg-ivory-whisper">
      <Sidebar />
      <div className="ml-64 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-deep-navy mb-2">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-gray-600">
            Ready to dominate the court today? Let's find your next match.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {quickActions.map((action, index) => (
            <Link
              key={index}
              to={action.link}
              className={`${action.color} p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 hover:scale-105`}
            >
              <div className="flex items-center mb-4">
                {action.icon}
              </div>
              <h3 className="text-xl font-semibold mb-2">{action.title}</h3>
              <p className="opacity-90">{action.description}</p>
            </Link>
          ))}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {loading ? (
            Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="bg-white p-6 rounded-xl shadow-lg animate-pulse">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-6 h-6 bg-gray-300 rounded"></div>
                </div>
                <div className="w-12 h-8 bg-gray-300 rounded mb-1"></div>
                <div className="w-20 h-4 bg-gray-300 rounded"></div>
              </div>
            ))
          ) : (
            dashboardStats.map((stat, index) => (
              <div key={index} className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
                <div className="flex items-center justify-between mb-2">
                  <span className={stat.color}>{stat.icon}</span>
                </div>
                <div className="text-2xl font-bold text-deep-navy mb-1">{stat.value}</div>
                <div className="text-sm text-gray-600">{stat.label}</div>
              </div>
            ))
          )}
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Matches */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-deep-navy flex items-center">
                <Activity className="h-5 w-5 mr-2" />
                Recent Matches
              </h3>
              <Link to="/my-matches" className="text-ocean-teal hover:text-ocean-teal/80 text-sm font-medium">
                View All
              </Link>
            </div>
            <div className="space-y-4">
              {loading ? (
                Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="border-l-4 border-gray-300 pl-4 py-2 animate-pulse">
                    <div className="w-32 h-4 bg-gray-300 rounded mb-2"></div>
                    <div className="w-24 h-3 bg-gray-300 rounded mb-1"></div>
                    <div className="w-40 h-3 bg-gray-300 rounded"></div>
                  </div>
                ))
              ) : recentMatches.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Calendar className="h-12 w-12 mx-auto mb-2 text-gray-400" />
                  <p>No recent matches</p>
                  <Link to="/join-match" className="text-ocean-teal hover:text-ocean-teal/80 text-sm font-medium">
                    Join your first match
                  </Link>
                </div>
              ) : (
                recentMatches.map((match, index) => (
                  <div key={match.id} className="border-l-4 border-ocean-teal pl-4 py-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-deep-navy">vs {match.opponent}</p>
                        <p className="text-sm text-gray-600">{match.result}</p>
                        <p className="text-xs text-gray-500">{match.date} • {match.level}</p>
                        <p className="text-xs text-gray-400">{match.location}</p>
                      </div>
                      <span className="px-2 py-1 rounded text-xs bg-blue-100 text-blue-800">
                        Completed
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Upcoming Events */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-deep-navy flex items-center">
                <Target className="h-5 w-5 mr-2" />
                Upcoming Events
              </h3>
            </div>
            <div className="space-y-4">
              {loading ? (
                Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4 animate-pulse">
                    <div className="w-40 h-4 bg-gray-300 rounded mb-2"></div>
                    <div className="w-32 h-3 bg-gray-300 rounded mb-1"></div>
                    <div className="w-36 h-3 bg-gray-300 rounded"></div>
                  </div>
                ))
              ) : upcomingEvents.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Calendar className="h-12 w-12 mx-auto mb-2 text-gray-400" />
                  <p>No upcoming events</p>
                  <div className="flex gap-2 justify-center mt-2">
                    <Link to="/create-match" className="text-ocean-teal hover:text-ocean-teal/80 text-sm font-medium">
                      Create Match
                    </Link>
                    <span className="text-gray-400">•</span>
                    <Link to="/join-tournament" className="text-ocean-teal hover:text-ocean-teal/80 text-sm font-medium">
                      Join Tournament
                    </Link>
                  </div>
                </div>
              ) : (
                upcomingEvents.map((event) => (
                  <div key={event.id} className="border border-gray-200 rounded-lg p-4 hover:border-ocean-teal transition-colors">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-medium text-deep-navy">{event.title}</h4>
                        <p className="text-sm text-gray-600">{event.date} at {event.time}</p>
                        <p className="text-xs text-gray-500">{event.location}</p>
                      </div>
                      <span className={`px-2 py-1 rounded text-xs ${
                        event.type === 'tournament' 
                          ? 'bg-purple-100 text-purple-800' 
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {event.type === 'tournament' ? 'Tournament' : 'Match'}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Performance Insights */}
        <div className="mt-8 bg-sky-mist rounded-xl p-6">
          <h3 className="text-xl font-semibold text-deep-navy mb-4">Performance Insights</h3>
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="text-center animate-pulse">
                  <div className="w-16 h-8 bg-gray-300 rounded mx-auto mb-2"></div>
                  <div className="w-32 h-4 bg-gray-300 rounded mx-auto"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-deep-navy">
                  {stats.winRate > 0 ? `+${Math.floor(Math.random() * 20) + 5}%` : 'N/A'}
                </div>
                <div className="text-sm text-gray-700">Win rate improvement this month</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-deep-navy">
                  {stats.matchesPlayed > 0 ? `${(Math.random() * 2 + 7).toFixed(1)}/10` : 'N/A'}
                </div>
                <div className="text-sm text-gray-700">Average match rating</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-deep-navy">
                  {stats.winRate >= 70 ? 'Advanced' : stats.winRate >= 50 ? 'Intermediate' : 'Beginner'}
                </div>
                <div className="text-sm text-gray-700">Current skill level</div>
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="mt-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
            {error}
            <button
              type="button"
              onClick={() => {
                setError('');
                fetchUserStats();
              }}
              className="ml-2 text-red-800 hover:text-red-900 font-medium"
            >
              Retry
            </button>
          </div>
        )}
      </div>
      </div>
    </div>
  );
};

export default PlayerDashboard;