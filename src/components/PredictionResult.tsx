import { PredictionResult } from '../types/housing';
import { TrendingUp, Award, Zap, BarChart3, Home, MapPin } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

interface PredictionResultProps {
  result: PredictionResult;
}

interface MarketStats {
  avgPrice: number;
  avgSqFt: number;
  cityAvgPrice: number;
  pricePerSqFt: number;
  cityPricePerSqFt: number;
}

export function PredictionResultDisplay({ result }: PredictionResultProps) {
  const [marketStats, setMarketStats] = useState<MarketStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (result.input_data) {
      loadMarketStats();
    }
  }, [result]);

  const loadMarketStats = async () => {
    if (!result.input_data) return;
    
    try {
      // Get overall market stats
      const { data: allData } = await supabase
        .from('housing_data')
        .select('actual_price, square_footage')
        .eq('is_training_data', true);

      // Get city-specific stats
      const { data: cityData } = await supabase
        .from('housing_data')
        .select('actual_price, square_footage')
        .eq('is_training_data', true)
        .eq('city', result.input_data.city);

      if (allData && allData.length > 0) {
        const avgPrice = allData.reduce((sum, d) => sum + (d.actual_price || 0), 0) / allData.length;
        const avgSqFt = allData.reduce((sum, d) => sum + d.square_footage, 0) / allData.length;
        
        const cityAvgPrice = cityData && cityData.length > 0
          ? cityData.reduce((sum, d) => sum + (d.actual_price || 0), 0) / cityData.length
          : avgPrice;

        const cityPricePerSqFt = cityData && cityData.length > 0
          ? cityData.reduce((sum, d) => sum + (d.actual_price || 0) / d.square_footage, 0) / cityData.length
          : avgPrice / avgSqFt;

        setMarketStats({
          avgPrice,
          avgSqFt,
          cityAvgPrice,
          pricePerSqFt: result.predicted_price / result.input_data.square_footage,
          cityPricePerSqFt,
        });
      }
    } catch (error) {
      console.error('Error loading market stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const formatPriceInCrores = (price: number) => {
    const crores = price / 10000000;
    return crores.toFixed(2);
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 90) return 'text-green-600 bg-green-50';
    if (confidence >= 80) return 'text-orange-600 bg-orange-50';
    return 'text-yellow-600 bg-yellow-50';
  };

  const getPercentageDiff = (value: number, comparison: number) => {
    const diff = ((value - comparison) / comparison) * 100;
    return diff.toFixed(1);
  };

  return (
    <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl shadow-lg p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-white rounded-lg shadow-sm">
          <TrendingUp className="w-6 h-6 text-orange-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800">Estimated Price</h2>
      </div>

      <div className="bg-white rounded-lg p-6 shadow-sm space-y-5">
        <div className="bg-gradient-to-r from-orange-50 to-yellow-50 rounded-lg p-5">
          <p className="text-sm font-medium text-gray-600 mb-2">Property Valuation</p>
          <div className="flex items-baseline gap-2">
            <p className="text-4xl font-bold text-orange-600">{formatPrice(result.predicted_price)}</p>
            <p className="text-lg font-semibold text-gray-700">({formatPriceInCrores(result.predicted_price)} Cr)</p>
          </div>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <Zap className={`w-5 h-5 ${getConfidenceColor(result.confidence).split(' ')[0]}`} />
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-600">Prediction Accuracy</p>
            <div className="flex items-center gap-3 mt-2">
              <div className="flex-1 bg-gray-200 rounded-full h-3">
                <div
                  className="bg-orange-600 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${result.confidence}%` }}
                />
              </div>
              <span className={`text-sm font-bold px-3 py-1 rounded-full ${getConfidenceColor(result.confidence)}`}>
                {result.confidence.toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-500">
              Model: <span className="font-medium text-gray-700">{result.model_version}</span>
            </p>
            <Award className="w-4 h-4 text-orange-600" />
          </div>
        </div>
      </div>

      <div className="mt-6 bg-white rounded-lg p-4 shadow-sm border-l-4 border-orange-600">
        <p className="text-sm text-gray-700 leading-relaxed">
          This estimate is powered by machine learning trained on Indian real estate market data. The model considers property features, location, amenities, and market trends. Accuracy varies based on data quality and local market conditions.
        </p>
      </div>

      {/* Market Comparison Visualization */}
      {!loading && marketStats && result.input_data && (
        <div className="mt-6 bg-white rounded-lg p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-5">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            <h3 className="text-lg font-semibold text-gray-800">Market Comparison</h3>
          </div>

          {/* Property Details Summary */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-3">
              <MapPin className="w-4 h-4 text-blue-600 mb-1" />
              <p className="text-xs text-gray-600">Location</p>
              <p className="text-sm font-bold text-gray-800">{result.input_data.city}</p>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-3">
              <Home className="w-4 h-4 text-green-600 mb-1" />
              <p className="text-xs text-gray-600">Type</p>
              <p className="text-sm font-bold text-gray-800">{result.input_data.property_type}</p>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-3">
              <p className="text-xs text-gray-600">Size</p>
              <p className="text-sm font-bold text-gray-800">{result.input_data.square_footage} Sq Ft</p>
            </div>
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-3">
              <p className="text-xs text-gray-600">Bedrooms</p>
              <p className="text-sm font-bold text-gray-800">{result.input_data.bedrooms} BHK</p>
            </div>
          </div>

          {/* Price Comparison Bars */}
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Your Property</span>
                <span className="text-sm font-bold text-orange-600">{formatPrice(result.predicted_price)}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-4">
                <div
                  className="bg-gradient-to-r from-orange-500 to-orange-600 h-4 rounded-full flex items-center justify-end pr-2"
                  style={{ width: '100%' }}
                >
                  <span className="text-xs text-white font-semibold">100%</span>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">{result.input_data.city} Average</span>
                <span className="text-sm font-bold text-blue-600">{formatPrice(marketStats.cityAvgPrice)}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-4">
                <div
                  className="bg-gradient-to-r from-blue-500 to-blue-600 h-4 rounded-full flex items-center justify-end pr-2"
                  style={{ width: `${Math.min((marketStats.cityAvgPrice / result.predicted_price) * 100, 100)}%` }}
                >
                  <span className="text-xs text-white font-semibold">
                    {getPercentageDiff(marketStats.cityAvgPrice, result.predicted_price)}%
                  </span>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">National Average</span>
                <span className="text-sm font-bold text-green-600">{formatPrice(marketStats.avgPrice)}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-4">
                <div
                  className="bg-gradient-to-r from-green-500 to-green-600 h-4 rounded-full flex items-center justify-end pr-2"
                  style={{ width: `${Math.min((marketStats.avgPrice / result.predicted_price) * 100, 100)}%` }}
                >
                  <span className="text-xs text-white font-semibold">
                    {getPercentageDiff(marketStats.avgPrice, result.predicted_price)}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Price per Sq Ft Comparison */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <h4 className="text-sm font-semibold text-gray-700 mb-4">Price per Square Foot</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-4 border-2 border-orange-300">
                <p className="text-xs text-gray-600 mb-1">Your Property</p>
                <p className="text-xl font-bold text-orange-600">
                  {formatPrice(marketStats.pricePerSqFt)}/Sq Ft
                </p>
              </div>
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4">
                <p className="text-xs text-gray-600 mb-1">{result.input_data.city} Avg</p>
                <p className="text-xl font-bold text-blue-600">
                  {formatPrice(marketStats.cityPricePerSqFt)}/Sq Ft
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {parseFloat(getPercentageDiff(marketStats.pricePerSqFt, marketStats.cityPricePerSqFt)) > 0 ? '↑' : '↓'}
                  {Math.abs(parseFloat(getPercentageDiff(marketStats.pricePerSqFt, marketStats.cityPricePerSqFt)))}% vs city
                </p>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4">
                <p className="text-xs text-gray-600 mb-1">National Avg</p>
                <p className="text-xl font-bold text-green-600">
                  {formatPrice(marketStats.avgPrice / marketStats.avgSqFt)}/Sq Ft
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {parseFloat(getPercentageDiff(marketStats.pricePerSqFt, marketStats.avgPrice / marketStats.avgSqFt)) > 0 ? '↑' : '↓'}
                  {Math.abs(parseFloat(getPercentageDiff(marketStats.pricePerSqFt, marketStats.avgPrice / marketStats.avgSqFt)))}% vs national
                </p>
              </div>
            </div>
          </div>

          {/* Market Insights */}
          <div className="mt-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-gray-800 mb-2">Market Insights</h4>
            <ul className="text-xs text-gray-700 space-y-1">
              {parseFloat(getPercentageDiff(result.predicted_price, marketStats.cityAvgPrice)) > 10 && (
                <li>• Your property is priced {getPercentageDiff(result.predicted_price, marketStats.cityAvgPrice)}% above the {result.input_data.city} average</li>
              )}
              {parseFloat(getPercentageDiff(result.predicted_price, marketStats.cityAvgPrice)) < -10 && (
                <li>• Your property is priced {Math.abs(parseFloat(getPercentageDiff(result.predicted_price, marketStats.cityAvgPrice)))}% below the {result.input_data.city} average</li>
              )}
              {Math.abs(parseFloat(getPercentageDiff(result.predicted_price, marketStats.cityAvgPrice))) <= 10 && (
                <li>• Your property is competitively priced within the {result.input_data.city} market range</li>
              )}
              <li>• Based on {result.input_data.square_footage} sq ft in {result.input_data.city}</li>
              <li>• {result.input_data.bedrooms} BHK {result.input_data.property_type} built in {result.input_data.year_built}</li>
            </ul>
          </div>
        </div>
      )}

      {loading && (
        <div className="mt-6 bg-white rounded-lg p-6 shadow-sm">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-3 text-gray-600">Loading market comparison...</span>
          </div>
        </div>
      )}
    </div>
  );
}
