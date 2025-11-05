import { useState } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { Languages, Loader2, CheckCircle } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function Translator({ user, onLogout }) {
  const [text, setText] = useState('');
  const [targetLanguage, setTargetLanguage] = useState('Spanish');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const languages = [
    'Spanish', 'French', 'German', 'Italian', 'Portuguese',
    'Japanese', 'Chinese', 'Korean', 'Arabic', 'Russian',
    'Hindi', 'Dutch', 'Swedish', 'Turkish', 'Greek'
  ];

  const handleTranslate = async () => {
    if (!text.trim()) return;

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API}/translate`,
        { text, target_language: targetLanguage },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setResult(response.data);
    } catch (error) {
      console.error('Translation error:', error);
      alert('Translation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-teal-50 to-blue-50">
      <Navbar user={user} onLogout={onLogout} />

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-green-600 to-teal-600 py-12 shadow-lg">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <Languages className="w-16 h-16 text-white mx-auto mb-4" />
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-3">
            AI Language Translator 🌍
          </h1>
          <p className="text-xl text-green-100">
            Break language barriers with instant AI-powered translations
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
                📝 Text to Translate
              </label>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Enter text in any language..."
                className="w-full px-4 py-4 border-2 border-gray-300 rounded-xl focus:ring-4 focus:ring-green-500 focus:border-green-500 text-lg"
                rows="5"
                data-testid="translation-input"
              />
            </div>

            <div>
              <label className="block text-lg font-semibold text-gray-900 mb-3">
                🌐 Target Language
              </label>
              <select
                value={targetLanguage}
                onChange={(e) => setTargetLanguage(e.target.value)}
                className="w-full px-4 py-4 border-2 border-gray-300 rounded-xl focus:ring-4 focus:ring-green-500 focus:border-green-500 text-lg"
                data-testid="language-select"
              >
                {languages.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleTranslate}
              disabled={loading || !text.trim()}
              className="w-full py-4 bg-gradient-to-r from-green-500 to-teal-600 hover:from-green-600 hover:to-teal-700 text-white font-bold text-lg rounded-xl shadow-lg transform hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center space-x-2"
              data-testid="translate-button"
            >
              {loading ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin" />
                  <span>Translating...</span>
                </>
              ) : (
                <>
                  <Languages className="w-6 h-6" />
                  <span>Translate Now</span>
                </>
              )}
            </button>
          </div>

          {/* Result Section */}
          {result && (
            <div className="mt-8 p-6 bg-gradient-to-br from-green-50 to-teal-50 border-2 border-green-200 rounded-xl" data-testid="translation-result">
              <div className="flex items-center space-x-2 mb-4">
                <CheckCircle className="w-6 h-6 text-green-600" />
                <h3 className="text-xl font-bold text-gray-900">Translation Result</h3>
              </div>

              <div className="space-y-4">
                <div className="bg-white p-4 rounded-lg">
                  <p className="text-sm font-semibold text-gray-600 mb-2">
                    Original ({result.source_language}):
                  </p>
                  <p className="text-gray-900 text-lg">{result.original_text}</p>
                </div>

                <div className="bg-gradient-to-r from-green-500 to-teal-600 p-4 rounded-lg text-white">
                  <p className="text-sm font-semibold mb-2">
                    Translated ({result.target_language}):
                  </p>
                  <p className="text-xl font-bold">{result.translated_text}</p>
                </div>

                <div className="flex justify-between text-sm text-gray-600">
                  <span>⏱️ Response time: {result.response_time}s</span>
                  <span>💬 Powered by AI</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Tips */}
        <div className="mt-8 bg-blue-50 border-l-4 border-blue-500 p-6 rounded-lg">
          <h3 className="text-lg font-bold text-gray-900 mb-3">💡 Translation Tips</h3>
          <ul className="space-y-2 text-gray-700">
            <li>• Keep sentences clear and concise for best results</li>
            <li>• Avoid slang or idioms for more accurate translations</li>
            <li>• Use proper punctuation to maintain context</li>
            <li>• Try translating back to verify accuracy</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default Translator;
