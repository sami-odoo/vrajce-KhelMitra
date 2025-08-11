import { Link } from "react-router-dom";
import { MapPin, Star, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface CourtCardProps {
  court: {
    id: number;
    name: string;
    location: string;
    rating: number;
    price: string;
    image: string;
    sports: string[];
    distance: string;
  };
  index: number;
}

export const EnhancedCourtCard = ({ court, index }: CourtCardProps) => {
  return (
    <Card className="glassmorphism overflow-hidden group card-hover animate-fade-in" style={{ animationDelay: `${index * 0.2}s` }}>
      <div className="relative h-48 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-psyco-black-DEFAULT to-transparent z-10" />
        <img
          src={court.image}
          alt={court.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute top-4 right-4 z-20 bg-psyco-black-card backdrop-blur-sm px-3 py-1 rounded-full text-sm font-semibold text-green-400">
          {court.price}
        </div>
        <div className="absolute bottom-4 left-4 z-20 flex items-center space-x-1 bg-psyco-black-card backdrop-blur-sm rounded-full px-3 py-1">
          <Star className="w-4 h-4 text-green-400 fill-current" />
          <span className="text-white text-sm font-medium">
            {court.rating}
          </span>
        </div>
      </div>

      <CardContent className="p-6">
        <h3 className="text-xl font-bold text-white mb-2">
          {court.name}
        </h3>
        <div className="flex items-center text-gray-300 mb-3">
          <MapPin className="w-4 h-4 mr-1 text-green-500" />
          <span className="text-sm">
            {court.location} • {court.distance}
          </span>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {court.sports.map((sport) => (
            <span
              key={sport}
              className="px-3 py-1 bg-green-500/10 text-green-400 text-xs font-medium rounded-full border border-green-500/20"
            >
              {sport}
            </span>
          ))}
        </div>

        <Link
          to={`/court/${court.id}`}
          className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-green-500 hover:bg-green-700 text-white rounded-lg font-medium transition-all duration-300 btn-glow"
        >
          <span>View Details</span>
          <ChevronRight className="w-4 h-4" />
        </Link>
      </CardContent>
    </Card>
  );
};