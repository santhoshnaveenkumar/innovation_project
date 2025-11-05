import { useState } from 'react';
import axios from 'axios';
import { Mic, DollarSign, MapPin, Loader2, Globe2 } from 'lucide-react';
import './App.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  // Translation state
  const [translationText, setTranslationText] = useState('');
  const [targetLanguage, setTargetLanguage] = useState('Spanish');
  const [translationResult, setTranslationResult] = useState(null);
  const [translationLoading, setTranslationLoading] = useState(false);

  // Budget state
  const [location, setLocation] = useState('');
  const [duration, setDuration] = useState(5);
  const [preferences, setPreferences] = useState('mid-range');
  const [budgetResult, setBudgetResult] = useState(null);
  const [budgetLoading, setBudgetLoading] = useState(false);

  // Context state
  const [contextQuery, setContextQuery] = useState('');
  const [contextResult, setContextResult] = useState(null);
  const [contextLoading, setContextLoading] = useState(false);

  // Translation handler
  const handleTranslate = async () => {
    if (!translationText.trim()) return;
    
    setTranslationLoading(true);
    try {
      const response = await axios.post(`${API}/translate`, {
        text: translationText,
        target_language: targetLanguage
      });
      setTranslationResult(response.data);
    } catch (error) {
      console.error('Translation error:', error);
      alert('Translation failed. Please try again.');
    } finally {
      setTranslationLoading(false);
    }
  };

  // Budget handler
  const handleBudget = async () => {
    if (!location.trim()) return;
    
    setBudgetLoading(true);
    try {
      const response = await axios.post(`${API}/budget`, {
        location: location,
        duration: parseInt(duration),
        preferences: preferences
      });
      setBudgetResult(response.data);
    } catch (error) {
      console.error('Budget error:', error);
      alert('Budget estimation failed. Please try again.');
    } finally {
      setBudgetLoading(false);
    }
  };

  // Context handler
  const handleContext = async () => {
    if (!contextQuery.trim()) return;
    
    setContextLoading(true);
    try {
      const response = await axios.get(`${API}/context`, {
        params: { query: contextQuery }
      });
      setContextResult(response.data);
    } catch (error) {
      console.error('Context error:', error);
      alert('Failed to get context. Please try again.');
    } finally {
      setContextLoading(false);
    }
  };

  // Demo function
  const runDemo = async () => {
    // Set demo values
    setTranslationText('Where is the nearest restaurant?');
    setTargetLanguage('Spanish');
    setLocation('Paris, France');
    setDuration(5);
    setPreferences('mid-range hotels, local food');
    setContextQuery('restaurants in Paris');

    // Run translation
    setTimeout(async () => {
      try {
        const translationRes = await axios.post(`${API}/translate`, {
          text: 'Where is the nearest restaurant?',
          target_language: 'Spanish'
        });
        setTranslationResult(translationRes.data);
      } catch (error) {
        console.error('Demo translation error:', error);
      }
    }, 500);

    // Run budget
    setTimeout(async () => {
      try {
        const budgetRes = await axios.post(`${API}/budget`, {
          location: 'Paris, France',
          duration: 5,
          preferences: 'mid-range hotels, local food'
        });
        setBudgetResult(budgetRes.data);
      } catch (error) {
        console.error('Demo budget error:', error);
      }
    }, 1000);

    // Run context
    setTimeout(async () => {
      try {
        const contextRes = await axios.get(`${API}/context`, {
          params: { query: 'restaurants in Paris' }
        });
        setContextResult(contextRes.data);
      } catch (error) {
        console.error('Demo context error:', error);
      }
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Globe2 className="w-10 h-10 text-blue-600" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Intelligent Travel Assistant</h1>
                <p className="text-sm text-gray-600">Your AI-powered travel companion</p>
              </div>
            </div>
            <button
              onClick={runDemo}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-sm"
            >
              Run Demo
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Translation Section */}
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100" data-testid="translation-section">
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Mic className="w-6 h-6 text-blue-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Speech Translator</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Text to Translate</label>
                <textarea
                  data-testid="translation-input"
                  value={translationText}
                  onChange={(e) => setTranslationText(e.target.value)}
                  placeholder="Enter text to translate..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows="3"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Target Language</label>
                <select
                  data-testid="target-language-select"
                  value={targetLanguage}
                  onChange={(e) => setTargetLanguage(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option>Spanish</option>
                  <option>French</option>
                  <option>German</option>
                  <option>Italian</option>
                  <option>Japanese</option>
                  <option>Chinese</option>
                  <option>Korean</option>
                  <option>Portuguese</option>
                </select>
              </div>

              <button
                data-testid="translate-button"
                onClick={handleTranslate}
                disabled={translationLoading || !translationText.trim()}
                className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {translationLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Translating...</span>
                  </>
                ) : (
                  <span>Translate</span>
                )}
              </button>

              {translationResult && (
                <div data-testid="translation-result" className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm font-medium text-gray-700 mb-1">Original ({translationResult.source_language}):</p>
                  <p className="text-gray-900 mb-3">{translationResult.original_text}</p>
                  <p className="text-sm font-medium text-gray-700 mb-1">Translation ({translationResult.target_language}):</p>
                  <p className="text-gray-900 font-semibold mb-2">{translationResult.translated_text}</p>
                  <p className="text-xs text-gray-500">Response time: {translationResult.response_time}s</p>
                </div>
              )}
            </div>
          </div>

          {/* Budget Planner Section */}
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100" data-testid="budget-section">
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-3 bg-green-100 rounded-lg">
                <DollarSign className="w-6 h-6 text-green-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Budget Planner</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Destination</label>
                <input
                  data-testid="location-input"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., Paris, France"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Duration (days)</label>
                <input
                  data-testid="duration-input"
                  type="number"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  min="1"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Preferences</label>
                <select
                  data-testid="preferences-select"
                  value={preferences}
                  onChange={(e) => setPreferences(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="budget">Budget</option>
                  <option value="mid-range">Mid-range</option>
                  <option value="luxury">Luxury</option>
                </select>
              </div>

              <button
                data-testid="budget-button"
                onClick={handleBudget}
                disabled={budgetLoading || !location.trim()}
                className="w-full py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {budgetLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Calculating...</span>
                  </>
                ) : (
                  <span>Estimate Budget</span>
                )}
              </button>

              {budgetResult && (
                <div data-testid="budget-result" className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="mb-3">
                    <p className="text-lg font-bold text-gray-900">Total: ${budgetResult.total_estimated_cost.toLocaleString()}</p>
                    <p className="text-xs text-gray-500">For {budgetResult.duration} days in {budgetResult.location}</p>
                  </div>
                  <div className="space-y-2 mb-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">🏨 Accommodation:</span>
                      <span className="font-medium">${budgetResult.breakdown.accommodation.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">🍽️ Food:</span>
                      <span className="font-medium">${budgetResult.breakdown.food.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">🚕 Transport:</span>
                      <span className="font-medium">${budgetResult.breakdown.transport.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">🎭 Activities:</span>
                      <span className="font-medium">${budgetResult.breakdown.activities.toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="border-t pt-2">
                    <p className="text-xs font-medium text-gray-700 mb-1">💡 Tips:</p>
                    <ul className="text-xs text-gray-600 space-y-1">
                      {budgetResult.tips.map((tip, idx) => (
                        <li key={idx}>• {tip}</li>
                      ))}
                    </ul>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Response time: {budgetResult.response_time}s</p>
                </div>
              )}
            </div>
          </div>

          {/* Smart Guide Section */}
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100" data-testid="guide-section">
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-3 bg-purple-100 rounded-lg">
                <MapPin className="w-6 h-6 text-purple-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Smart Guide</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Ask About</label>
                <input
                  data-testid="context-input"
                  type="text"
                  value={contextQuery}
                  onChange={(e) => setContextQuery(e.target.value)}
                  placeholder="e.g., restaurants in Tokyo"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  onKeyPress={(e) => e.key === 'Enter' && handleContext()}
                />
              </div>

              <button
                data-testid="context-button"
                onClick={handleContext}
                disabled={contextLoading || !contextQuery.trim()}
                className="w-full py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {contextLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Searching...</span>
                  </>
                ) : (
                  <span>Get Guide</span>
                )}
              </button>

              {contextResult && (
                <div data-testid="context-result" className="mt-4 p-4 bg-purple-50 border border-purple-200 rounded-lg max-h-96 overflow-y-auto">
                  <p className="text-sm font-medium text-gray-700 mb-2">📍 About: {contextResult.query}</p>
                  <p className="text-sm text-gray-700 mb-3">{contextResult.context}</p>
                  
                  <div className="mb-3">
                    <p className="text-xs font-medium text-gray-700 mb-1">✨ Suggestions:</p>
                    <ul className="text-xs text-gray-600 space-y-1">
                      {contextResult.suggestions.map((suggestion, idx) => (
                        <li key={idx}>• {suggestion}</li>
                      ))}
                    </ul>
                  </div>
                  
                  <div className="mb-2">
                    <p className="text-xs font-medium text-gray-700 mb-1">💰 Average Costs:</p>
                    <div className="text-xs text-gray-600 space-y-1">
                      {Object.entries(contextResult.average_costs).map(([key, value]) => (
                        <div key={key} className="flex justify-between">
                          <span className="capitalize">{key}:</span>
                          <span className="font-medium">{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <p className="text-xs text-gray-500 mt-2">Response time: {contextResult.response_time}s</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Pre-Demo Checklist */}
        <div className="mt-12 bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-3">📋 Pre-Demo Checklist</h3>
          <ul className="space-y-2 text-sm text-gray-700">
            <li className="flex items-center space-x-2">
              <span className="text-green-600">✓</span>
              <span>Check Internet Connection</span>
            </li>
            <li className="flex items-center space-x-2">
              <span className="text-green-600">✓</span>
              <span>Backend APIs are running</span>
            </li>
            <li className="flex items-center space-x-2">
              <span className="text-green-600">✓</span>
              <span>AI-powered responses enabled</span>
            </li>
          </ul>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-center space-x-6 text-sm text-gray-600">
            <a href="#" className="hover:text-blue-600">About</a>
            <a href="#" className="hover:text-blue-600">Contact</a>
            <a href="#" className="hover:text-blue-600">Credits</a>
          </div>
          <p className="text-center text-xs text-gray-500 mt-2">© 2025 Intelligent Travel Assistant</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
