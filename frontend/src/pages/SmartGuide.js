import { useState } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { MapPin, Loader2, Compass } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function SmartGuide({ user, onLogout }) {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const quickQueries = [
    'Best restaurants in Tokyo',
    'Things to do in Paris',
    'Local customs in Dubai',
    'Average meal cost in Rome',
    'Best time to visit Bali',
  ];

  const handleSearch = async (searchQuery = query) => {
    if (!searchQuery.trim()) return;

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API}/context`, {
        params: { query: searchQuery },
        headers: { Authorization: `Bearer ${token}` },
      });
      setResult(response.data);
      setQuery(searchQuery);
    } catch (error) {
      console.error('Context error:', error);
      alert('Failed to get information. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      <Navbar user={user} onLogout={onLogout} />

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 py-12 shadow-lg">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <MapPin className="w-16 h-16 text-white mx-auto mb-4" />
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-3">
            Smart Travel Guide 🗺️
          </h1>
          <p className="text-xl text-purple-100">
            Get instant answers to all your travel questions with AI
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          {/* Search Section */}
          <div className="space-y-6">
            <div>
              <label className="block text-lg font-semibold text-gray-900 mb-3">
                🔍 Ask About Any Destination
              </label>
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="e.g., Best time to visit Barcelona"
                  className="flex-1 px-4 py-4 border-2 border-gray-300 rounded-xl focus:ring-4 focus:ring-purple-500 focus:border-purple-500 text-lg"
                  data-testid="query-input"
                />
                <button
                  onClick={() => handleSearch()}
                  disabled={loading || !query.trim()}
                  className="px-6 py-4 bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white font-bold rounded-xl shadow-lg transform hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  data-testid="search-button"
                >
                  {loading ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                  ) : (
                    <Compass className="w-6 h-6" />
                  )}
                </button>
              </div>
            </div>

            {/* Quick Queries */}
            <div>
              <p className="text-sm font-medium text-gray-600 mb-3">💡 Try these popular queries:</p>
              <div className="flex flex-wrap gap-2">
                {quickQueries.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSearch(q)}
                    className="px-4 py-2 bg-purple-100 hover:bg-purple-200 text-purple-700 rounded-full text-sm font-medium transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Result Section */}
          {result && (
            <div className="mt-8 p-6 bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 rounded-xl" data-testid="guide-result">
              <div className="mb-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  📍 {result.query}
                </h3>
                <p className="text-gray-700 leading-relaxed">{result.context}</p>
              </div>

              <div className="bg-white p-6 rounded-lg mb-6">
                <h4 className="font-bold text-gray-900 mb-3 flex items-center">
                  ✨ Suggestions:
                </h4>
                <ul className="space-y-2">
                  {result.suggestions.map((suggestion, idx) => (
                    <li key={idx} className="flex items-start">
                      <span className="text-purple-600 mr-2 font-bold">{idx + 1}.</span>
                      <span className="text-gray-700">{suggestion}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-gradient-to-r from-purple-500 to-pink-600 p-6 rounded-lg text-white">
                <h4 className="font-bold mb-3 flex items-center">
                  💰 Average Costs:
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {Object.entries(result.average_costs).map(([key, value]) => (
                    <div key={key} className="flex justify-between items-center bg-white/20 rounded-lg px-4 py-2">
                      <span className="capitalize font-medium">{key}:</span>
                      <span className="font-bold">{value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <p className="text-center text-sm text-gray-500 mt-4">
                ⏱️ Retrieved in {result.response_time}s | 🤖 AI-Powered Insights
              </p>
            </div>
          )}

          {!result && !loading && (
            <div className="mt-8 text-center p-12 bg-gray-50 rounded-xl">
              <MapPin className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 text-lg">
                Enter a question about any destination to get started!
              </p>
            </div>
          )}
        </div>

        {/* Tips */}
        <div className="mt-8 bg-blue-50 border-l-4 border-blue-500 p-6 rounded-lg">
          <h3 className="text-lg font-bold text-gray-900 mb-3">🎯 Smart Guide Tips</h3>
          <ul className="space-y-2 text-gray-700">
            <li>• Ask specific questions for detailed information</li>
            <li>• Include the destination name for accurate results</li>
            <li>• Try queries about food, culture, costs, or activities</li>
            <li>• Use this guide to plan your itinerary efficiently</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default SmartGuide;
