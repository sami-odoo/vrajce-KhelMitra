import { Link } from "react-router-dom";
import { Search, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";

export const DarkNavigation = () => {
  return (
    <nav className="glassmorphism sticky top-0 z-50 border-b border-green-500/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-8">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-green-700 rounded-lg flex items-center justify-center">
                <Trophy className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">
                QuickCourt
              </span>
            </Link>
            <div className="hidden md:flex space-x-6">
              <Link
                to="/courts"
                className="text-white hover:text-green-400 transition-colors duration-300 link-hover text-sm font-medium tracking-wide"
              >
                Courts
              </Link>
              <Link
                to="/matches"
                className="text-white hover:text-green-400 transition-colors duration-300 link-hover text-sm font-medium tracking-wide"
              >
                Matches
              </Link>
              <Link
                to="/community"
                className="text-white hover:text-green-400 transition-colors duration-300 link-hover text-sm font-medium tracking-wide"
              >
                Community
              </Link>
              <Link
                to="/design-demo"
                className="text-white hover:text-green-400 transition-colors duration-300 link-hover text-sm font-medium tracking-wide"
              >
                Design Demo
              </Link>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <button className="p-2 text-white hover:text-green-400 transition-colors">
              <Search className="w-5 h-5" />
            </button>
            <Link
              to="/login"
              className="px-4 py-2 text-white hover:text-green-400 transition-colors"
            >
              Login
            </Link>
            <Button className="bg-green-500 hover:bg-green-700 text-white font-medium py-2 px-6 rounded-lg transition-all duration-300 btn-glow">
              <Link to="/signup">Sign Up</Link>
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
};