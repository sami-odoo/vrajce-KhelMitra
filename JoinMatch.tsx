import React, { useEffect, useState } from "react";
import { Calendar, MapPin, Users, Filter } from "lucide-react";
import { Sidebar } from "../components/Sidebar";
import { getCurrentUser, getToken } from "../utils/auth";

interface BackendMatch {
  id: string;
  user_id: string;
  date_time: string;
  location: string;
  players_required: number;
  level_of_game: string;
  creator_name?: string;
  current_participants?: number; // <-- add this
}

const JoinMatch: React.FC = () => {
  const [filters, setFilters] = useState({
    level: "",
    date: "",
    location: "",
  });
  const [matches, setMatches] = useState<BackendMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pendingRequests, setPendingRequests] = useState<{
    [matchId: string]: boolean;
  }>({});
  const [clicked, setClicked] = useState<{ [matchId: string]: boolean }>({});
  const [participatingMatchIds, setParticipatingMatchIds] = useState<string[]>(
    []
  );
  const currentUser = getCurrentUser();
  const token = getToken();

  useEffect(() => {
    const fetchMatches = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch("http://localhost:5000/api/matches/all");
        const data = await res.json();
        if (!res.ok) {
          setError(data.message || "Failed to fetch matches");
          setLoading(false);
          return;
        }
        setMatches(data.matches || []);
        setLoading(false);
      } catch (err) {
        setError("Network error");
        setLoading(false);
      }
    };
    fetchMatches();
  }, []);

  useEffect(() => {
    const fetchParticipating = async () => {
      if (!token) return;
      try {
        const res = await fetch(
          "http://localhost:5000/api/matches/participating",
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );
        const data = await res.json();
        if (res.ok) {
          setParticipatingMatchIds(data.matchIds.map(String));
        }
      } catch (err) {
        // ignore
      }
    };
    fetchParticipating();
  }, [token]);

  const handleJoin = async (matchId: string) => {
    setClicked((prev) => ({ ...prev, [matchId]: true }));
    try {
      const res = await fetch("http://localhost:5000/api/join-requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ match_id: matchId }),
      });
      if (res.ok) {
        setPendingRequests((prev) => ({ ...prev, [matchId]: true }));
      } else {
        setPendingRequests((prev) => ({ ...prev, [matchId]: false }));
        setClicked((prev) => ({ ...prev, [matchId]: false }));
        const data = await res.json();
        alert(data.message || "Failed to send join request");
      }
    } catch (err) {
      setPendingRequests((prev) => ({ ...prev, [matchId]: false }));
      setClicked((prev) => ({ ...prev, [matchId]: false }));
      alert("Network error");
    }
  };

  const filteredMatches = matches.filter((match) => {
    // Hide matches created by the current user
    if (
      currentUser &&
      match.user_id &&
      String(match.user_id) === String(currentUser.id)
    ) {
      return false;
    }
    // Hide matches the user is already participating in
    if (participatingMatchIds.includes(String(match.id))) {
      return false;
    }
    const matchDate = match.date_time ? match.date_time.split("T")[0] : "";
    return (
      (filters.level === "" || match.level_of_game === filters.level) &&
      (filters.date === "" || matchDate === filters.date) &&
      (filters.location === "" ||
        match.location.toLowerCase().includes(filters.location.toLowerCase()))
    );
  });

  return (
    <div className="min-h-screen bg-ivory-whisper">
      <Sidebar />
      <div className="ml-64 py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-deep-navy mb-2">
              Join a Match
            </h1>
            <p className="text-gray-600">
              Find and join pickleball matches in your area
            </p>
          </div>

          {/* Filters */}
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
            <div className="flex items-center mb-4">
              <Filter className="h-5 w-5 text-ocean-teal mr-2" />
              <h2 className="text-lg font-semibold text-deep-navy">
                Filter Matches
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-deep-navy mb-2">
                  Skill Level
                </label>
                <select
                  value={filters.level}
                  onChange={(e) =>
                    setFilters({ ...filters, level: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-teal focus:border-transparent"
                >
                  <option value="">All Levels</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-deep-navy mb-2">
                  Date
                </label>
                <input
                  type="date"
                  value={filters.date}
                  onChange={(e) =>
                    setFilters({ ...filters, date: e.target.value })
                  }
                  min={new Date().toISOString().split("T")[0]}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-teal focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-deep-navy mb-2">
                  Location
                </label>
                <input
                  type="text"
                  value={filters.location}
                  onChange={(e) =>
                    setFilters({ ...filters, location: e.target.value })
                  }
                  placeholder="Search by location..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-teal focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="text-red-600 text-center mb-4">{error}</div>
          )}
          {loading ? (
            <div className="text-center py-12">Loading...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredMatches.length === 0 ? (
                <div className="col-span-2 text-center text-gray-500">
                  No matches found.
                </div>
              ) : (
                filteredMatches.map((match) => (
                  <div
                    key={match.id}
                    className="bg-sky-mist rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-deep-navy mb-1">
                          {match.level_of_game} Match
                        </h3>
                        <p className="text-sm text-gray-600">
                          Organized by {match.creator_name || "Unknown"}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-1 rounded text-xs ${
                          match.level_of_game === "Beginner"
                            ? "bg-green-100 text-green-800"
                            : match.level_of_game === "Intermediate"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {match.level_of_game}
                      </span>
                    </div>

                    <div className="space-y-3 mb-6">
                      <div className="flex items-center text-sm text-deep-navy">
                        <Calendar className="h-4 w-4 mr-2" />
                        {new Date(match.date_time).toLocaleDateString()} at{" "}
                        {new Date(match.date_time).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                      <div className="flex items-center text-sm text-deep-navy">
                        <MapPin className="h-4 w-4 mr-2" />
                        {match.location}
                      </div>
                      <div className="flex items-center text-sm text-deep-navy">
                        <Users className="h-4 w-4 mr-2" />
                        {match.players_required -
                          (match.current_participants || 0)}{" "}
                        player
                        {match.players_required -
                          (match.current_participants || 0) !==
                        1
                          ? "s"
                          : ""}{" "}
                        needed
                      </div>
                    </div>

                    <button
                      className={`w-full py-2 px-4 rounded-lg font-semibold transition-all transform
                      ${
                        pendingRequests[match.id]
                          ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                          : "bg-lemon-zest text-deep-navy hover:bg-lemon-zest/90 hover:scale-[1.02]"
                      }
                    `}
                      disabled={
                        !!pendingRequests[match.id] || !!clicked[match.id]
                      }
                      onClick={() => handleJoin(match.id)}
                    >
                      {pendingRequests[match.id]
                        ? "Request Sent"
                        : clicked[match.id]
                        ? "Sending..."
                        : "Join"}
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default JoinMatch;
