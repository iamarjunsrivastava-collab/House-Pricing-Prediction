import { useState } from 'react';
import { PredictionForm } from './components/PredictionForm';
import { PredictionResultDisplay } from './components/PredictionResult';
import { DataVisualization } from './components/DataVisualization';
import { RecentPredictions } from './components/RecentPredictions';
import { FileUploadVisualization } from './components/FileUploadVisualization';
import { PredictionResult } from './types/housing';
import { Brain, Calculator, History, Upload, BarChart3 } from 'lucide-react';

type TabType = 'prediction' | 'history' | 'upload' | 'market';

function App() {
  const [predictionResult, setPredictionResult] = useState<PredictionResult | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('prediction');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-50 to-orange-50">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-800 mb-3">
            भारतीय संपत्ति मूल्य अनुमान
          </h1>
          <h2 className="text-3xl font-semibold text-gray-700 mb-4">
            Indian Real Estate Valuation
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Advanced machine learning model trained on Indian property markets. Get accurate price estimates for apartments, villas, and flats across major Indian cities.
          </p>
        </header>

        {/* Tab Navigation */}
        <div className="mb-8">
          <div className="bg-white rounded-xl shadow-lg p-2 sticky top-4 z-10">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              <button
                onClick={() => setActiveTab('prediction')}
                className={`flex items-center justify-center gap-2 px-6 py-4 rounded-lg font-semibold transition-all ${
                  activeTab === 'prediction'
                    ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-md'
                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Calculator className="w-5 h-5" />
                <span className="hidden sm:inline">Price Prediction</span>
                <span className="sm:hidden">Predict</span>
              </button>

              <button
                onClick={() => setActiveTab('history')}
                className={`flex items-center justify-center gap-2 px-6 py-4 rounded-lg font-semibold transition-all ${
                  activeTab === 'history'
                    ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md'
                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                }`}
              >
                <History className="w-5 h-5" />
                <span className="hidden sm:inline">History</span>
                <span className="sm:hidden">History</span>
              </button>

              <button
                onClick={() => setActiveTab('upload')}
                className={`flex items-center justify-center gap-2 px-6 py-4 rounded-lg font-semibold transition-all ${
                  activeTab === 'upload'
                    ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-md'
                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Upload className="w-5 h-5" />
                <span className="hidden sm:inline">Upload Data</span>
                <span className="sm:hidden">Upload</span>
              </button>

              <button
                onClick={() => setActiveTab('market')}
                className={`flex items-center justify-center gap-2 px-6 py-4 rounded-lg font-semibold transition-all ${
                  activeTab === 'market'
                    ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-md'
                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                }`}
              >
                <BarChart3 className="w-5 h-5" />
                <span className="hidden sm:inline">Market Analysis</span>
                <span className="sm:hidden">Market</span>
              </button>
            </div>
          </div>
        </div>

        {/* Tab Content */}
        <div className="mb-8">
          {activeTab === 'prediction' && (
            <div className="space-y-8 animate-fadeIn">
              <div className="bg-gradient-to-r from-orange-100 to-yellow-100 rounded-xl p-6 shadow-md">
                <div className="flex items-center gap-3 mb-2">
                  <Calculator className="w-6 h-6 text-orange-600" />
                  <h3 className="text-xl font-bold text-gray-800">Property Price Prediction</h3>
                </div>
                <p className="text-gray-700">
                  Enter your property details to get an instant AI-powered price estimate with market comparison and insights.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <PredictionForm onPrediction={setPredictionResult} />

                {predictionResult ? (
                  <PredictionResultDisplay result={predictionResult} />
                ) : (
                  <div className="bg-white rounded-xl shadow-lg p-8 flex items-center justify-center">
                    <div className="text-center">
                      <Brain className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500 text-lg">
                        Enter property details to get an AI-powered price prediction
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="animate-fadeIn space-y-6">
              <div className="bg-gradient-to-r from-blue-100 to-cyan-100 rounded-xl p-6 shadow-md">
                <div className="flex items-center gap-3 mb-2">
                  <History className="w-6 h-6 text-blue-600" />
                  <h3 className="text-xl font-bold text-gray-800">Prediction History</h3>
                </div>
                <p className="text-gray-700">
                  View all recent property price predictions with detailed information and accuracy scores.
                </p>
              </div>
              <RecentPredictions />
            </div>
          )}

          {activeTab === 'upload' && (
            <div className="animate-fadeIn space-y-6">
              <div className="bg-gradient-to-r from-purple-100 to-pink-100 rounded-xl p-6 shadow-md">
                <div className="flex items-center gap-3 mb-2">
                  <Upload className="w-6 h-6 text-purple-600" />
                  <h3 className="text-xl font-bold text-gray-800">Upload & Visualize Data</h3>
                </div>
                <p className="text-gray-700">
                  Upload your Excel files to create interactive scatter plots and histograms for data analysis.
                </p>
              </div>
              <FileUploadVisualization />
            </div>
          )}

          {activeTab === 'market' && (
            <div className="animate-fadeIn space-y-6">
              <div className="bg-gradient-to-r from-green-100 to-emerald-100 rounded-xl p-6 shadow-md">
                <div className="flex items-center gap-3 mb-2">
                  <BarChart3 className="w-6 h-6 text-green-600" />
                  <h3 className="text-xl font-bold text-gray-800">Market Analysis</h3>
                </div>
                <p className="text-gray-700">
                  Explore comprehensive market data, price trends, and statistics across Indian cities.
                </p>
              </div>
              <DataVisualization />
            </div>
          )}
        </div>

        <footer className="mt-16 text-center">
          <div className="bg-gradient-to-r from-orange-100 to-blue-100 rounded-lg p-6 mb-6">
            <p className="text-gray-700 font-medium mb-2">Covering All Major Indian Markets</p>
            <p className="text-sm text-gray-600">
              Mumbai • Delhi • Bangalore • Hyderabad • Pune • Kolkata • Ahmedabad • Chennai • Noida
            </p>
          </div>
          <p className="text-gray-600 text-sm">
            Powered by ML • Built with React + Supabase • Trained on Indian Real Estate Data
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;
