import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { Languages, DollarSign, MapPin, Sparkles, TrendingUp, Globe } from 'lucide-react';

function Dashboard({ user, onLogout }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50">
      <Navbar user={user} onLogout={onLogout} />

      {/* Hero Section */}
      <div
        className="relative h-96 bg-cover bg-center"
        style={{
          backgroundImage: 'url(https://images.pexels.com/photos/346885/pexels-photo-346885.jpeg?w=1200&q=80)',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-blue-900/90 to-purple-900/90"></div>
        <div className="relative z-10 h-full flex flex-col justify-center items-center text-white px-4">
          <Sparkles className="w-16 h-16 mb-4 animate-pulse" />
          <h1 className="text-5xl md:text-6xl font-bold text-center mb-4">
            Welcome, {user?.name}! 🌍
          </h1>
          <p className="text-xl md:text-2xl text-center max-w-2xl">
            Your AI-powered travel companion is ready to make your journey extraordinary
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-2xl p-6 text-white transform hover:scale-105 transition-transform">
            <Globe className="w-12 h-12 mb-4 opacity-80" />
            <h3 className="text-3xl font-bold mb-2">50+</h3>
            <p className="text-blue-100">Languages Supported</p>
          </div>
          <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl shadow-2xl p-6 text-white transform hover:scale-105 transition-transform">
            <TrendingUp className="w-12 h-12 mb-4 opacity-80" />
            <h3 className="text-3xl font-bold mb-2">AI-Powered</h3>
            <p className="text-green-100">Smart Budget Planning</p>
          </div>
          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl shadow-2xl p-6 text-white transform hover:scale-105 transition-transform">
            <Sparkles className="w-12 h-12 mb-4 opacity-80" />
            <h3 className="text-3xl font-bold mb-2">Real-Time</h3>
            <p className="text-purple-100">Travel Guidance</p>
          </div>
        </div>

        {/* Feature Cards */}
        <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">
          Choose Your Travel Tool 🌟
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Translator Card */}
          <Link
            to="/translator"
            className="group bg-white rounded-2xl shadow-xl overflow-hidden transform hover:scale-105 transition-all hover:shadow-2xl"
            data-testid="translator-card"
          >
            <div
              className="h-48 bg-cover bg-center relative"
              style={{
                backgroundImage: 'url(https://images.unsplash.com/photo-1706823871410-ed8b01faef7e?w=600&q=80)',
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-green-500/80 to-teal-600/80 group-hover:from-green-600/90 group-hover:to-teal-700/90 transition-all"></div>
              <div className="relative z-10 h-full flex flex-col items-center justify-center text-white">
                <Languages className="w-16 h-16 mb-3" />
                <h3 className="text-2xl font-bold">Translator</h3>
              </div>
            </div>
            <div className="p-6">
              <p className="text-gray-600 mb-4">
                Translate text into 50+ languages instantly with AI-powered accuracy. Break language barriers effortlessly!
              </p>
              <div className="flex items-center text-green-600 font-semibold">
                <span>Start Translating</span>
                <span className="ml-2 group-hover:translate-x-2 transition-transform">→</span>
              </div>
            </div>
          </Link>

          {/* Budget Planner Card */}
          <Link
            to="/budget"
            className="group bg-white rounded-2xl shadow-xl overflow-hidden transform hover:scale-105 transition-all hover:shadow-2xl"
            data-testid="budget-card"
          >
            <div
              className="h-48 bg-cover bg-center relative"
              style={{
                backgroundImage: 'url(https://images.unsplash.com/photo-1614088459293-5669fadc3448?w=600&q=80)',
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-orange-500/80 to-red-600/80 group-hover:from-orange-600/90 group-hover:to-red-700/90 transition-all"></div>
              <div className="relative z-10 h-full flex flex-col items-center justify-center text-white">
                <DollarSign className="w-16 h-16 mb-3" />
                <h3 className="text-2xl font-bold">Budget Planner</h3>
              </div>
            </div>
            <div className="p-6">
              <p className="text-gray-600 mb-4">
                Get smart budget estimates for your trip. Plan accommodation, food, transport, and activities with AI insights.
              </p>
              <div className="flex items-center text-orange-600 font-semibold">
                <span>Plan Your Budget</span>
                <span className="ml-2 group-hover:translate-x-2 transition-transform">→</span>
              </div>
            </div>
          </Link>

          {/* Smart Guide Card */}
          <Link
            to="/guide"
            className="group bg-white rounded-2xl shadow-xl overflow-hidden transform hover:scale-105 transition-all hover:shadow-2xl"
            data-testid="guide-card"
          >
            <div
              className="h-48 bg-cover bg-center relative"
              style={{
                backgroundImage: 'url(https://images.unsplash.com/photo-1685850749074-9cf8023d7e8d?w=600&q=80)',
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/80 to-pink-600/80 group-hover:from-purple-600/90 group-hover:to-pink-700/90 transition-all"></div>
              <div className="relative z-10 h-full flex flex-col items-center justify-center text-white">
                <MapPin className="w-16 h-16 mb-3" />
                <h3 className="text-2xl font-bold">Smart Guide</h3>
              </div>
            </div>
            <div className="p-6">
              <p className="text-gray-600 mb-4">
                Get contextual travel information, local tips, and average costs. Your AI travel guide for any destination!
              </p>
              <div className="flex items-center text-purple-600 font-semibold">
                <span>Explore Now</span>
                <span className="ml-2 group-hover:translate-x-2 transition-transform">→</span>
              </div>
            </div>
          </Link>
        </div>

        {/* Tips Section */}
        <div className="mt-12 bg-gradient-to-r from-yellow-50 to-orange-50 border-l-4 border-yellow-400 rounded-lg p-6 shadow-lg">
          <h3 className="text-xl font-bold text-gray-900 mb-3">💡 Travel Tips</h3>
          <ul className="space-y-2 text-gray-700">
            <li className="flex items-start">
              <span className="text-yellow-500 mr-2">✓</span>
              <span>Use the translator for real-time communication in foreign countries</span>
            </li>
            <li className="flex items-start">
              <span className="text-yellow-500 mr-2">✓</span>
              <span>Plan your budget early to find the best deals and save money</span>
            </li>
            <li className="flex items-start">
              <span className="text-yellow-500 mr-2">✓</span>
              <span>Ask the smart guide about local customs and hidden gems</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
