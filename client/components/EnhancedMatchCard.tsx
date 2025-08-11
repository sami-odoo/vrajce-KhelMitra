import { Link } from "react-router-dom";
import { Clock, MapPin, Users, Trophy, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface MatchCardProps {
  match: {
    id: number;
    sport: string;
    time: string;
    location: string;
    players: string;
    skillLevel: string;
    organizer: string;
  };
  index: number;
}

export const EnhancedMatchCard = ({ match, index }: MatchCardProps) => {
  return (
    <Card className="glassmorphism p-6 card-hover animate-slide-in" style={{ animationDelay: `${index * 0.2}s` }}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-700 rounded-xl flex items-center justify-center">
            <Trophy className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-white">{match.sport}</h3>
            <p className="text-sm text-gray-300">{match.skillLevel}</p>
          </div>
        </div>
        <Badge className="bg-green-500/10 text-green-400 border-green-500/20 animate-pulse-glow">
          {match.players} Players
        </Badge>
      </div>

      <CardContent className="p-0">
        <div className="space-y-3 mb-6">
          <div className="flex items-center text-gray-300">
            <Clock className="w-4 h-4 mr-2 text-green-500" />
            <span className="text-sm">{match.time}</span>
          </div>
          <div className="flex items-center text-gray-300">
            <MapPin className="w-4 h-4 mr-2 text-green-500" />
            <span className="text-sm">{match.location}</span>
          </div>
          <div className="flex items-center text-gray-300">
            <Users className="w-4 h-4 mr-2 text-green-500" />
            <span className="text-sm">
              Organized by {match.organizer}
            </span>
          </div>
        </div>

        <Link
          to={`/match/${match.id}`}
          className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-green-500 hover:bg-green-700 text-white rounded-lg font-medium transition-all duration-300 btn-glow"
        >
          <span>Request to Join</span>
          <ChevronRight className="w-4 h-4" />
        </Link>
      </CardContent>
    </Card>
  );
};