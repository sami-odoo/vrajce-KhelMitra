import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, ArrowRight, Quote, MapPin, Calendar, Users } from "lucide-react";

export const DesignSystemDemo = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section with Ambient Blobs */}
      <section className="relative section-padding overflow-hidden">
        {/* Ambient decoration blobs */}
        <div className="absolute top-1/3 left-1/4 w-64 h-64 bg-green-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 right-1/4 w-72 h-72 bg-green-400/5 rounded-full blur-3xl" />
        
        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <h1 className="text-6xl font-bold text-white mb-6 text-glow animate-fade-in">
            Premium <span className="text-green-500">Dark UI</span> Design
          </h1>
          <p className="text-xl text-gray-300 mb-8 animate-slide-in">
            Experience the power of glassmorphism, neon accents, and smooth animations
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in">
            {/* Primary CTA Button */}
            <Button className="bg-green-500 hover:bg-green-700 text-white font-medium py-3 px-8 rounded-lg transition-all duration-300 btn-glow">
              Get Started
            </Button>
            
            {/* Secondary CTA Button */}
            <Button variant="outline" className="bg-transparent border border-green-500 text-green-500 hover:bg-green-500/10 font-medium py-3 px-8 rounded-lg transition-all duration-300">
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* Cards Section */}
      <section className="section-padding">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-white text-center mb-12 text-glow">
            Design Components
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Glass Card with Image */}
            <Card className="glassmorphism overflow-hidden group card-hover">
              <div className="relative h-48">
                <div className="absolute inset-0 bg-gradient-to-t from-psyco-black-DEFAULT to-transparent z-10" />
                <div className="w-full h-full bg-gradient-to-br from-green-500/20 to-green-700/20 transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute top-4 left-4 z-20 bg-psyco-black-card p-2 rounded-lg text-psyco-green-DEFAULT">
                  <MapPin size={20} />
                </div>
              </div>
              <CardContent className="p-6">
                <CardTitle className="text-xl font-semibold text-white mb-2">
                  Service Card
                </CardTitle>
                <CardDescription className="text-gray-300 text-sm mb-4">
                  Beautiful glassmorphism card with hover effects and gradient overlays
                </CardDescription>
                <a className="inline-flex items-center text-psyco-green-light hover:text-psyco-green-DEFAULT transition-colors text-sm font-medium link-hover">
                  Learn more
                  <ArrowRight size={16} className="ml-1" />
                </a>
              </CardContent>
            </Card>

            {/* Testimonial Card */}
            <Card className="glassmorphism p-6 relative card-hover">
              <div className="absolute top-6 right-6 text-psyco-green-DEFAULT opacity-20">
                <Quote size={48} />
              </div>
              <div className="flex flex-col sm:flex-row gap-4 mb-4 items-start sm:items-center">
                <div className="h-16 w-16 rounded-full overflow-hidden border-2 border-psyco-green-muted bg-gradient-to-br from-green-500/20 to-green-700/20">
                  <div className="w-full h-full flex items-center justify-center text-green-500 font-bold text-xl">
                    JD
                  </div>
                </div>
                <div>
                  <h4 className="text-lg font-medium text-white">John Doe</h4>
                  <p className="text-sm text-gray-400">CEO, TechCorp</p>
                  <div className="flex mt-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={14} className="text-psyco-green-light fill-psyco-green-light" />
                    ))}
                  </div>
                </div>
              </div>
              <p className="text-gray-300">
                "This design system is absolutely stunning. The glassmorphism effects and animations create an incredible user experience."
              </p>
            </Card>

            {/* Feature Card */}
            <Card className="glassmorphism card-hover">
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-green-500/10 rounded-lg">
                    <Users className="text-green-500" size={24} />
                  </div>
                  <Badge className="bg-green-500/10 text-green-500 border-green-500/20 animate-pulse-glow">
                    New
                  </Badge>
                </div>
                <CardTitle className="text-white">Community Features</CardTitle>
                <CardDescription className="text-gray-300">
                  Connect with other users and build amazing experiences together
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm text-gray-300">
                    <Calendar size={16} className="text-green-500" />
                    Real-time collaboration
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-300">
                    <Users size={16} className="text-green-500" />
                    Team management
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Navigation Demo */}
      <section className="section-padding">
        <div className="max-w-4xl mx-auto">
          <h3 className="text-2xl font-bold text-white mb-8 text-center">Navigation Elements</h3>
          
          {/* Navigation Links */}
          <div className="flex flex-wrap justify-center gap-8 mb-8">
            <a className="text-white hover:text-green-400 transition-colors duration-300 link-hover text-sm font-medium tracking-wide">
              Home
            </a>
            <a className="text-white hover:text-green-400 transition-colors duration-300 link-hover text-sm font-medium tracking-wide">
              About
            </a>
            <a className="text-white hover:text-green-400 transition-colors duration-300 link-hover text-sm font-medium tracking-wide">
              Services
            </a>
            <a className="text-white hover:text-green-400 transition-colors duration-300 link-hover text-sm font-medium tracking-wide">
              Contact
            </a>
          </div>

          {/* Floating Elements */}
          <div className="flex justify-center gap-4">
            <div className="glassmorphism p-4 rounded-full animate-float">
              <Star className="text-green-500 animate-glow" size={24} />
            </div>
            <div className="glassmorphism p-4 rounded-full animate-float" style={{ animationDelay: '1s' }}>
              <Calendar className="text-green-500 animate-glow" size={24} />
            </div>
            <div className="glassmorphism p-4 rounded-full animate-float" style={{ animationDelay: '2s' }}>
              <Users className="text-green-500 animate-glow" size={24} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};