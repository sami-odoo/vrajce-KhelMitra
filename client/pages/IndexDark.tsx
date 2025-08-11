import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Search, Calendar, Play, ChevronRight, Trophy } from "lucide-react";
import { DarkNavigation } from "@/components/DarkNavigation";
import { EnhancedCourtCard } from "@/components/EnhancedCourtCard";
import { EnhancedMatchCard } from "@/components/EnhancedMatchCard";
import { Button } from "@/components/ui/button";

export default function IndexDark() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const popularCourts = [
    {
      id: 1,
      name: "Sports Complex Arena",
      location: "Downtown District",
      rating: 4.8,
      price: "₹500/hour",
      image:
        "https://images.unsplash.com/photo-1544944194-b447c5c04315?w=400&h=300&fit=crop&crop=center",
      sports: ["Basketball", "Tennis", "Badminton"],
      distance: "2.3 km",
    },
    {
      id: 2,
      name: "Elite Sports Center",
      location: "Business Park",
      rating: 4.9,
      price: "₹750/hour",
      image:
        "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300&fit=crop&crop=center",
      sports: ["Football", "Cricket", "Volleyball"],
      distance: "1.8 km",
    },
    {
      id: 3,
      name: "Community Sports Hub",
      location: "Residential Area",
      rating: 4.6,
      price: "₹350/hour",
      image:
        "https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?w=400&h=300&fit=crop&crop=center",
      sports: ["Table Tennis", "Squash", "Gym"],
      distance: "3.1 km",
    },
  ];

  const featuredMatches = [
    {
      id: 1,
      sport: "Basketball",
      time: "6:00 PM Today",
      location: "Sports Complex Arena",
      players: "3/5",
      skillLevel: "Intermediate",
      organizer: "Mike Johnson",
    },
    {
      id: 2,
      sport: "Football",
      time: "8:00 AM Tomorrow",
      location: "Elite Sports Center",
      players: "8/11",
      skillLevel: "Advanced",
      organizer: "Sarah Wilson",
    },
    {
      id: 3,
      sport: "Tennis",
      time: "4:00 PM Tomorrow",
      location: "Community Sports Hub",
      players: "2/4",
      skillLevel: "Beginner",
      organizer: "David Chen",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <DarkNavigation />

      {/* Hero Section with Ambient Blobs */}
      <section className="relative h-[80vh] flex items-center justify-center overflow-hidden">
        {/* Ambient decoration blobs */}
        <div className="absolute top-1/3 left-1/4 w-64 h-64 bg-green-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 right-1/4 w-72 h-72 bg-green-400/5 rounded-full blur-3xl" />
        
        <div className="absolute inset-0 bg-gradient-to-br from-background via-background/90 to-background/80" />

        <div
          className={`relative z-10 text-center text-white max-w-4xl mx-auto px-4 transition-all duration-1000 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}
        >
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight text-glow">
            Find Your Perfect
            <span className="block text-green-500 animate-glow">
              Sports Match
            </span>
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-gray-300 max-w-2xl mx-auto">
            Connect with players, book courts, and join the ultimate sports
            community experience
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-fade-in">
            <Button className="bg-green-500 hover:bg-green-700 text-white font-semibold text-lg py-4 px-8 rounded-lg transition-all duration-300 btn-glow">
              <Link to="/book-court" className="flex items-center space-x-2">
                <Calendar className="w-5 h-5" />
                <span>Book a Court</span>
              </Link>
            </Button>
            <Button variant="outline" className="bg-transparent border border-green-500 text-green-500 hover:bg-green-500/10 font-semibold text-lg py-4 px-8 rounded-lg transition-all duration-300">
              <Link to="/join-match" className="flex items-center space-x-2">
                <Play className="w-5 h-5" />
                <span>Join a Match</span>
              </Link>
            </Button>
          </div>
        </div>

        {/* Floating search bar */}
        <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 w-full max-w-2xl px-4">
          <div className="glassmorphism p-6 rounded-2xl">
            <div className="flex items-center space-x-4">
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Search for courts, sports, or locations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-white/10 border border-green-500/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                />
              </div>
              <Button className="bg-green-500 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 btn-glow">
                <Search className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Courts Section */}
      <section className="section-padding">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 text-glow">
              Popular Courts Near You
            </h2>
            <p className="text-lg text-gray-300 max-w-2xl mx-auto">
              Discover top-rated sports facilities with premium amenities and
              flexible booking options
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {popularCourts.map((court, index) => (
              <EnhancedCourtCard key={court.id} court={court} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* Featured Matches Section */}
      <section className="section-padding">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 text-glow">
              Join Active Matches
            </h2>
            <p className="text-lg text-gray-300 max-w-2xl mx-auto">
              Find players looking for teammates and jump into exciting games
              happening near you
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredMatches.map((match, index) => (
              <EnhancedMatchCard key={match.id} match={match} index={index} />
            ))}
          </div>

          <div className="text-center mt-8">
            <Button variant="outline" className="bg-transparent border-2 border-green-500 text-green-500 hover:bg-green-500/10 px-6 py-3 rounded-xl font-medium transition-all duration-300">
              <Link to="/matches" className="inline-flex items-center space-x-2">
                <span>View All Matches</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="glassmorphism mt-16 border-t border-green-500/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-green-700 rounded-lg flex items-center justify-center">
                  <Trophy className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold text-white">QuickCourt</span>
              </div>
              <p className="text-gray-300">
                Connecting sports enthusiasts and providing premium court
                booking experiences.
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4 text-white">For Players</h4>
              <ul className="space-y-2 text-gray-300">
                <li>
                  <Link
                    to="/book-court"
                    className="hover:text-green-400 transition-colors link-hover"
                  >
                    Book Courts
                  </Link>
                </li>
                <li>
                  <Link
                    to="/join-match"
                    className="hover:text-green-400 transition-colors link-hover"
                  >
                    Join Matches
                  </Link>
                </li>
                <li>
                  <Link
                    to="/create-match"
                    className="hover:text-green-400 transition-colors link-hover"
                  >
                    Create Match
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4 text-white">For Court Owners</h4>
              <ul className="space-y-2 text-gray-300">
                <li>
                  <Link
                    to="/owner-signup"
                    className="hover:text-green-400 transition-colors link-hover"
                  >
                    List Your Court
                  </Link>
                </li>
                <li>
                  <Link
                    to="/owner-dashboard"
                    className="hover:text-green-400 transition-colors link-hover"
                  >
                    Owner Dashboard
                  </Link>
                </li>
                <li>
                  <Link
                    to="/pricing"
                    className="hover:text-green-400 transition-colors link-hover"
                  >
                    Pricing
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4 text-white">Support</h4>
              <ul className="space-y-2 text-gray-300">
                <li>
                  <Link
                    to="/help"
                    className="hover:text-green-400 transition-colors link-hover"
                  >
                    Help Center
                  </Link>
                </li>
                <li>
                  <Link
                    to="/contact"
                    className="hover:text-green-400 transition-colors link-hover"
                  >
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link
                    to="/about"
                    className="hover:text-green-400 transition-colors link-hover"
                  >
                    About
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-green-500/10 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 QuickCourt. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}