import React from 'react';
import { Link } from 'react-router-dom';
import { Users, Trophy, Video, Target } from 'lucide-react';

export const Home: React.FC = () => {
  const features = [
    {
      icon: <Users className="h-12 w-12 text-ocean-teal" />,
      title: "Match Creation and Joining",
      description: "Easily create matches or join existing ones. Find players at your skill level and location."
    },
    {
      icon: <Trophy className="h-12 w-12 text-ocean-teal" />,
      title: "Tournament Registration",
      description: "Participate in local tournaments and compete with the best players in your area."
    },
    {
      icon: <Video className="h-12 w-12 text-ocean-teal" />,
      title: "Game Video Upload & AI Analysis",
      description: "Upload your game videos and get AI-powered insights to improve your performance."
    },
    {
      icon: <Target className="h-12 w-12 text-ocean-teal" />,
      title: "Player Connection & Level-Based Matchmaking",
      description: "Connect with players of similar skill levels for competitive and fun matches."
    }
  ];

  return (
    <div className="min-h-screen bg-ivory-whisper">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-ocean-teal to-deep-navy text-ivory-whisper">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Connect. Compete. Conquer <br />
              <span className="text-lemon-zest">Pickleball</span> with PicklePro.
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-gray-200">
              Create matches, join tournaments, and analyze your game like a pro.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/join-match"
                className="bg-lemon-zest text-deep-navy px-8 py-4 rounded-lg text-lg font-semibold hover:bg-lemon-zest/90 transition-all transform hover:scale-105"
              >
                Join a Match
              </Link>
              <Link
                to="/create-match"
                className="bg-sky-mist text-deep-navy px-8 py-4 rounded-lg text-lg font-semibold hover:bg-sky-mist/90 transition-all transform hover:scale-105"
              >
                Create a Match
              </Link>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-ivory-whisper to-transparent"></div>
      </section>

      {/* Feature Highlights */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-deep-navy mb-4">
              Everything You Need to Excel at Pickleball
            </h2>
            <p className="text-xl text-gray-600">
              From casual matches to competitive tournaments, we've got you covered
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-sky-mist p-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2"
              >
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0">
                    {feature.icon}
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-deep-navy mb-3">
                      {feature.title}
                    </h3>
                    <p className="text-deep-navy/80">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-ocean-teal text-ivory-whisper py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Ready to Take Your Game to the Next Level?
          </h2>
          <p className="text-xl mb-8 text-gray-200">
            Join thousands of players who are already using PicklePro to improve their game
          </p>
          <Link
            to="/signup"
            className="inline-block bg-lemon-zest text-deep-navy px-8 py-4 rounded-lg text-lg font-semibold hover:bg-lemon-zest/90 transition-all transform hover:scale-105"
          >
            Get Started Today
          </Link>
        </div>
      </section>
    </div>
  );
};