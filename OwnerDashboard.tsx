import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Users, Calendar, DollarSign, TrendingUp, MapPin, PieChart, BarChart3, Activity } from 'lucide-react';
import { getCurrentUser, getToken } from '../utils/auth';
import { Tournament } from '../types';

interface DashboardStats {
  totalRevenue: number;
  totalRegistrations: number;
  activeTournaments: number;
  avgRegistrationsPerTournament: number;
}

interface TournamentWithRegistrations extends Tournament {
  registrationCount: number;
}

const OwnerDashboard: React.FC = () => {
  const user = getCurrentUser();
  const [tournaments, setTournaments] = useState<TournamentWithRegistrations[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats>({
    totalRevenue: 0,
    totalRegistrations: 0,
    activeTournaments: 0,
    avgRegistrationsPerTournament: 0
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch tournaments
        const tournamentsResponse = await fetch('http://localhost:5000/api/tournaments/all');
        const tournamentsData = await tournamentsResponse.json();
        
        if (tournamentsResponse.ok) {
          const tournamentsWithRegistrations = await Promise.all(
            (tournamentsData.tournaments || []).map(async (tournament: Tournament) => {
              try {
                const registrationsResponse = await fetch(
                  `http://localhost:5000/api/tournaments/${tournament.id}/registrations`
                );
                const registrationsData = await registrationsResponse.json();
                const registrationCount = registrationsData.registrations?.length || 0;
                
                return {
                  ...tournament,
                  registrationCount
                };
              } catch (error) {
                return {
                  ...tournament,
                  registrationCount: 0
                };
              }
            })
          );

          setTournaments(tournamentsWithRegistrations);

          // Calculate stats
          const totalRegistrations = tournamentsWithRegistrations.reduce(
            (sum, t) => sum + t.registrationCount, 0
          );
          const totalRevenue = tournamentsWithRegistrations.reduce(
            (sum, t) => sum + (t.fee * t.registrationCount), 0
          );
          const activeTournaments = tournamentsWithRegistrations.length;
          const avgRegistrationsPerTournament = activeTournaments > 0 
            ? Math.round(totalRegistrations / activeTournaments) 
            : 0;

          setStats({
            totalRevenue,
            totalRegistrations,
            activeTournaments,
            avgRegistrationsPerTournament
          });
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const dashboardStats = [
    { 
      label: "Total Registrations", 
      value: stats.totalRegistrations.toString(), 
      icon: <Users className="h-6 w-6" />, 
      change: "+12%",
      color: "text-blue-600"
    },
    { 
      label: "Active Tournaments", 
      value: stats.activeTournaments.toString(), 
      icon: <Trophy className="h-6 w-6" />, 
      change: "+1",
      color: "text-green-600"
    },
    { 
      label: "Total Revenue", 
      value: `₹${stats.totalRevenue.toLocaleString()}`, 
      icon: <DollarSign className="h-6 w-6" />, 
      change: "+8%",
      color: "text-purple-600"
    },
    { 
      label: "Avg. Registrations", 
      value: stats.avgRegistrationsPerTournament.toString(), 
      icon: <TrendingUp className="h-6 w-6" />, 
      change: "+5%",
      color: "text-orange-600"
    }
  ];

  return (
    <div className="min-h-screen bg-ivory-whisper py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-deep-navy mb-2">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-gray-600">
            Manage your club, tournaments, and community all in one place.
          </p>
        </div>

        {/* Quick Action */}
        <div className="mb-8">
          <Link
            to="/create-tournament"
            className="inline-flex items-center bg-ocean-teal text-ivory-whisper px-8 py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 hover:scale-105"
          >
            <Trophy className="h-8 w-8 mr-4" />
            <div>
              <h3 className="text-xl font-semibold">Create Tournament</h3>
              <p className="opacity-90">Organize new tournaments for your club</p>
            </div>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {dashboardStats.map((stat, index) => (
            <div key={index} className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className={`${stat.color}`}>{stat.icon}</div>
                <span className="text-green-600 text-sm font-medium">{stat.change}</span>
              </div>
              <div className="text-2xl font-bold text-deep-navy mb-1">{stat.value}</div>
              <div className="text-sm text-gray-600">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Tournament Registration Chart */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-deep-navy flex items-center">
                <PieChart className="h-5 w-5 mr-2" />
                Tournament Registrations
              </h3>
            </div>
            <div className="space-y-4">
              {tournaments.map((tournament, index) => {
                const percentage = stats.totalRegistrations > 0 
                  ? Math.round((tournament.registrationCount / stats.totalRegistrations) * 100)
                  : 0;
                const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-orange-500', 'bg-red-500'];
                
                return (
                  <div key={tournament.id} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-4 h-4 rounded-full ${colors[index % colors.length]}`}></div>
                      <span className="text-sm font-medium text-deep-navy">{tournament.name}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-600">{tournament.registrationCount}</span>
                      <div className="w-20 bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${colors[index % colors.length]}`}
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                      <span className="text-xs text-gray-500 w-8">{percentage}%</span>
                    </div>
                  </div>
                );
              })}
              {tournaments.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <PieChart className="h-12 w-12 mx-auto mb-2 text-gray-400" />
                  <p>No tournament data available</p>
                </div>
              )}
            </div>
          </div>

          {/* Revenue Breakdown */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-deep-navy flex items-center">
                <BarChart3 className="h-5 w-5 mr-2" />
                Revenue Breakdown
              </h3>
            </div>
            <div className="space-y-4">
              {tournaments.map((tournament, index) => {
                const revenue = tournament.fee * tournament.registrationCount;
                const percentage = stats.totalRevenue > 0 
                  ? Math.round((revenue / stats.totalRevenue) * 100)
                  : 0;
                const colors = ['bg-emerald-500', 'bg-blue-500', 'bg-purple-500', 'bg-orange-500', 'bg-pink-500'];
                
                return (
                  <div key={tournament.id} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-deep-navy">{tournament.name}</span>
                      <span className="text-sm font-semibold text-deep-navy">₹{revenue.toLocaleString()}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div 
                        className={`h-3 rounded-full ${colors[index % colors.length]}`}
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>{tournament.registrationCount} registrations × ₹{tournament.fee}</span>
                      <span>{percentage}%</span>
                    </div>
                  </div>
                );
              })}
              {tournaments.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <BarChart3 className="h-12 w-12 mx-auto mb-2 text-gray-400" />
                  <p>No revenue data available</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Active Tournaments */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-deep-navy">Active Tournaments</h3>
              <Link
                to="/create-tournament"
                className="text-ocean-teal hover:text-ocean-teal/80 text-sm font-medium"
              >
                Create New
              </Link>
            </div>
            <div className="space-y-4">
              {loading ? (
                <div className="text-center py-4 text-gray-500">Loading tournaments...</div>
              ) : tournaments.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Trophy className="h-12 w-12 mx-auto mb-2 text-gray-400" />
                  <p>No tournaments created yet</p>
                  <Link
                    to="/create-tournament"
                    className="text-ocean-teal hover:text-ocean-teal/80 text-sm font-medium"
                  >
                    Create your first tournament
                  </Link>
                </div>
              ) : (
                tournaments.map((tournament) => (
                  <div key={tournament.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-medium text-deep-navy">{tournament.name}</h4>
                      <span className="bg-lemon-zest text-deep-navy px-2 py-1 rounded text-xs font-medium">
                        {tournament.fee === 0 ? 'FREE' : `₹${tournament.fee}`}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-sm text-gray-600">
                      <div>
                        <span>{new Date(tournament.date).toLocaleDateString()}</span>
                        <span className="ml-4">{tournament.registrationCount}/{tournament.maxTeams} teams</span>
                      </div>
                      <Link
                        to={`/tournament-registrations/${tournament.id}`}
                        className="text-ocean-teal hover:text-ocean-teal/80 text-xs font-medium bg-sky-mist px-2 py-1 rounded transition-colors"
                      >
                        View Entries ({tournament.registrationCount})
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-semibold text-deep-navy mb-6">Recent Activity</h3>
            <div className="space-y-4">
              {[
                { action: "New member registration", user: "Alex Kumar", time: "2 hours ago" },
                { action: "Tournament payment received", user: "Sarah Chen", time: "4 hours ago" },
                { action: "Court booking", user: "Mike Johnson", time: "6 hours ago" },
                { action: "Match result uploaded", user: "Emma Davis", time: "1 day ago" }
              ].map((activity, index) => (
                <div key={index} className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-ocean-teal rounded-full mt-2"></div>
                  <div>
                    <p className="text-sm text-deep-navy">
                      <span className="font-medium">{activity.user}</span> - {activity.action}
                    </p>
                    <p className="text-xs text-gray-500">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Club Information */}
        <div className="mt-8 bg-sky-mist rounded-xl p-6">
          <h3 className="text-xl font-semibold text-deep-navy mb-4">Club Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-center space-x-3">
              <MapPin className="h-6 w-6 text-ocean-teal" />
              <div>
                <p className="font-medium text-deep-navy">Location</p>
                <p className="text-sm text-gray-700">{user?.location || 'Mumbai, India'}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Calendar className="h-6 w-6 text-ocean-teal" />
              <div>
                <p className="font-medium text-deep-navy">Courts Available</p>
                <p className="text-sm text-gray-700">{user?.courts || 4} courts</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Users className="h-6 w-6 text-ocean-teal" />
              <div>
                <p className="font-medium text-deep-navy">Operating Hours</p>
                <p className="text-sm text-gray-700">6:00 AM - 10:00 PM</p>
              </div>
            </div>
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold text-deep-navy">Tournament Fill Rate</h4>
              <Activity className="h-5 w-5 text-blue-500" />
            </div>
            <div className="space-y-3">
              {tournaments.map((tournament) => {
                const fillRate = Math.round((tournament.registrationCount / tournament.maxTeams) * 100);
                return (
                  <div key={tournament.id} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-700">{tournament.name}</span>
                      <span className="font-medium">{fillRate}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          fillRate >= 80 ? 'bg-green-500' : 
                          fillRate >= 50 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${fillRate}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold text-deep-navy">Revenue by Type</h4>
              <DollarSign className="h-5 w-5 text-green-500" />
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-700">Free Tournaments</span>
                <span className="font-medium">{tournaments.filter(t => t.fee === 0).length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-700">Paid Tournaments</span>
                <span className="font-medium">{tournaments.filter(t => t.fee > 0).length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-700">Avg. Entry Fee</span>
                <span className="font-medium">
                  ₹{tournaments.length > 0 ? Math.round(tournaments.reduce((sum, t) => sum + t.fee, 0) / tournaments.length) : 0}
                </span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t">
                <span className="text-gray-700 font-medium">Total Revenue</span>
                <span className="font-bold text-green-600">₹{stats.totalRevenue.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold text-deep-navy">Quick Actions</h4>
              <Trophy className="h-5 w-5 text-purple-500" />
            </div>
            <div className="space-y-3">
              <Link
                to="/create-tournament"
                className="block w-full bg-ocean-teal text-white text-center py-2 px-4 rounded-lg hover:bg-ocean-teal/90 transition-colors"
              >
                Create Tournament
              </Link>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="block w-full bg-gray-100 text-gray-700 text-center py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Refresh Data
              </button>
              <div className="text-center text-xs text-gray-500 pt-2">
                Last updated: {new Date().toLocaleTimeString()}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OwnerDashboard;