import { useState } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { DollarSign, Loader2, TrendingUp } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function BudgetPlanner({ user, onLogout }) {
  const [location, setLocation] = useState('');
  const [duration, setDuration] = useState(7);
  const [preferences, setPreferences] = useState('mid-range');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleEstimate = async () => {
    if (!location.trim()) return;

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API}/budget`,
        { location, duration: parseInt(duration), preferences },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setResult(response.data);
    } catch (error) {
      console.error('Budget error:', error);
      alert('Budget estimation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-pink-50">
      <Navbar user={user} onLogout={onLogout} />

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-orange-600 to-red-600 py-12 shadow-lg">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <DollarSign className="w-16 h-16 text-white mx-auto mb-4" />
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-3">
            Smart Budget Planner 💰
          </h1>
          <p className="text-xl text-orange-100">
            Get AI-powered budget estimates for your dream trip
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          {/* Input Section */}
          <div className="space-y-6">
            <div>
              <label className="block text-lg font-semibold text-gray-900 mb-3">
                🌍 Destination
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Paris, France"
                className="w-full px-4 py-4 border-2 border-gray-300 rounded-xl focus:ring-4 focus:ring-orange-500 focus:border-orange-500 text-lg"
                data-testid="location-input"
              />
            </div>

            <div>
              <label className="block text-lg font-semibold text-gray-900 mb-3">
                📅 Trip Duration (Days)
              </label>
              <input
                type="number"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                min="1"
                max="365"
                className="w-full px-4 py-4 border-2 border-gray-300 rounded-xl focus:ring-4 focus:ring-orange-500 focus:border-orange-500 text-lg"
                data-testid="duration-input"
              />
            </div>

            <div>
              <label className="block text-lg font-semibold text-gray-900 mb-3">
                🏯 Budget Preference
              </label>
              <select
                value={preferences}
                onChange={(e) => setPreferences(e.target.value)}
                className="w-full px-4 py-4 border-2 border-gray-300 rounded-xl focus:ring-4 focus:ring-orange-500 focus:border-orange-500 text-lg"
                data-testid="preferences-select"
              >
                <option value="budget">Budget - Affordable Options</option>
                <option value="mid-range">Mid-Range - Balanced Comfort</option>
                <option value="luxury">Luxury - Premium Experience</option>
              </select>
            </div>

            <button
              onClick={handleEstimate}
              disabled={loading || !location.trim()}
              className="w-full py-4 bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white font-bold text-lg rounded-xl shadow-lg transform hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center space-x-2"
              data-testid="estimate-button"
            >
              {loading ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin" />
                  <span>Calculating...</span>
                </>
              ) : (
                <>
                  <TrendingUp className="w-6 h-6" />
                  <span>Estimate Budget</span>
                </>
              )}
            </button>
          </div>

          {/* Result Section */}
          {result && (
            <div className="mt-8 p-6 bg-gradient-to-br from-orange-50 to-red-50 border-2 border-orange-200 rounded-xl" data-testid="budget-result">
              <div className="text-center mb-6">
                <h3 className="text-3xl font-bold text-gray-900 mb-2">
                  Total Budget: ${result.total_estimated_cost.toLocaleString()}
                </h3>
                <p className="text-gray-600">
                  For {result.duration} days in {result.location} ({result.currency})
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-white p-4 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">🏨 Accommodation</span>
                    <span className="font-bold text-lg">${result.breakdown.accommodation.toLocaleString()}</span>
                  </div>
                </div>
                <div className="bg-white p-4 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">🍽️ Food & Dining</span>
                    <span className="font-bold text-lg">${result.breakdown.food.toLocaleString()}</span>
                  </div>
                </div>
                <div className="bg-white p-4 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">🚕 Transportation</span>
                    <span className="font-bold text-lg">${result.breakdown.transport.toLocaleString()}</span>
                  </div>
                </div>
                <div className="bg-white p-4 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">🎭 Activities</span>
                    <span className="font-bold text-lg">${result.breakdown.activities.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="bg-yellow-50 p-4 rounded-lg">
                <h4 className="font-bold text-gray-900 mb-3">💡 Money-Saving Tips:</h4>
                <ul className="space-y-2">
                  {result.tips.map((tip, idx) => (
                    <li key={idx} className="text-gray-700 flex items-start">
                      <span className="text-yellow-600 mr-2">•</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="text-center text-sm text-gray-500 mt-4">
                ⏱️ Calculated in {result.response_time}s | 🤖 Powered by AI
              </p>
            </div>
          )}
        </div>

        {/* Tips */}
        <div className="mt-8 bg-blue-50 border-l-4 border-blue-500 p-6 rounded-lg">
          <h3 className="text-lg font-bold text-gray-900 mb-3">📊 Budget Planning Tips</h3>
          <ul className="space-y-2 text-gray-700">
            <li>• Add 10-20% buffer for unexpected expenses</li>
            <li>• Book flights and accommodations early for better rates</li>
            <li>• Use local transportation and eat where locals eat</li>
            <li>• Consider travel insurance for peace of mind</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default BudgetPlanner;
