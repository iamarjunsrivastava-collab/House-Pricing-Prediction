import { useState } from 'react';
import { HousingFeatures, PredictionResult, INDIAN_CITIES, PROPERTY_TYPES, FACING_DIRECTIONS } from '../types/housing';
import { Home, MapPin, Building2, Zap } from 'lucide-react';

interface PredictionFormProps {
  onPrediction: (result: PredictionResult) => void;
}

export function PredictionForm({ onPrediction }: PredictionFormProps) {
  const [loading, setLoading] = useState(false);
  const [features, setFeatures] = useState<HousingFeatures>({
    square_footage: 1200,
    bedrooms: 2,
    bathrooms: 2.0,
    year_built: 2018,
    lot_size: 3000,
    garage_spaces: 1,
    location_score: 8,
    condition_score: 8,
    city: 'Mumbai',
    property_type: 'Apartment',
    has_parking: true,
    has_gym: true,
    has_pool: false,
    has_security: true,
    floor_level: 8,
    facing: 'East',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/predict-price`;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ features }),
      });

      if (!response.ok) throw new Error('Prediction failed');

      const result = await response.json();
      onPrediction({ ...result, input_data: features });
    } catch (error) {
      console.error('Prediction error:', error);
      alert('Failed to get prediction. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const updateFeature = (key: keyof HousingFeatures, value: string | boolean) => {
    setFeatures(prev => ({
      ...prev,
      [key]: typeof value === 'boolean' ? value : (isNaN(parseFloat(value)) ? value : parseFloat(value)),
    }));
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-8">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-orange-100 rounded-lg">
          <Home className="w-6 h-6 text-orange-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Property Details</h2>
          <p className="text-sm text-gray-600">Enter property information for price prediction</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <MapPin className="w-5 h-5 text-orange-600" />
            <h3 className="text-lg font-semibold text-gray-800">Location</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                City
              </label>
              <select
                value={features.city}
                onChange={(e) => updateFeature('city', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                required
              >
                {INDIAN_CITIES.map(city => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location Score (1-10)
              </label>
              <input
                type="number"
                value={features.location_score}
                onChange={(e) => updateFeature('location_score', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                required
                min="1"
                max="10"
                step="1"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Facing Direction
              </label>
              <select
                value={features.facing}
                onChange={(e) => updateFeature('facing', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                required
              >
                {FACING_DIRECTIONS.map(dir => (
                  <option key={dir} value={dir}>{dir}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center gap-2 mb-4">
            <Building2 className="w-5 h-5 text-orange-600" />
            <h3 className="text-lg font-semibold text-gray-800">Property Type</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Property Type
              </label>
              <select
                value={features.property_type}
                onChange={(e) => updateFeature('property_type', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                required
              >
                {PROPERTY_TYPES.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Size (Sq. Feet)
              </label>
              <input
                type="number"
                value={features.square_footage}
                onChange={(e) => updateFeature('square_footage', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                required
                min="250"
                step="50"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Year Built
              </label>
              <input
                type="number"
                value={features.year_built}
                onChange={(e) => updateFeature('year_built', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                required
                min="1950"
                max="2100"
              />
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center gap-2 mb-4">
            <Home className="w-5 h-5 text-orange-600" />
            <h3 className="text-lg font-semibold text-gray-800">Structure</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Bedrooms
              </label>
              <input
                type="number"
                value={features.bedrooms}
                onChange={(e) => updateFeature('bedrooms', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                required
                min="1"
                step="1"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Bathrooms
              </label>
              <input
                type="number"
                value={features.bathrooms}
                onChange={(e) => updateFeature('bathrooms', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                required
                min="1"
                step="0.5"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Floor Level
              </label>
              <input
                type="number"
                value={features.floor_level}
                onChange={(e) => updateFeature('floor_level', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                required
                min="0"
                max="50"
                step="1"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Condition Score (1-10)
              </label>
              <input
                type="number"
                value={features.condition_score}
                onChange={(e) => updateFeature('condition_score', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                required
                min="1"
                max="10"
                step="1"
              />
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center gap-2 mb-4">
            <Zap className="w-5 h-5 text-orange-600" />
            <h3 className="text-lg font-semibold text-gray-800">Amenities</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-orange-50 transition-colors">
              <input
                type="checkbox"
                checked={features.has_parking}
                onChange={(e) => updateFeature('has_parking', e.target.checked)}
                className="w-5 h-5 text-orange-600 rounded"
              />
              <span className="text-sm font-medium text-gray-700">Parking</span>
            </label>

            <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-orange-50 transition-colors">
              <input
                type="checkbox"
                checked={features.has_gym}
                onChange={(e) => updateFeature('has_gym', e.target.checked)}
                className="w-5 h-5 text-orange-600 rounded"
              />
              <span className="text-sm font-medium text-gray-700">Gym</span>
            </label>

            <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-orange-50 transition-colors">
              <input
                type="checkbox"
                checked={features.has_pool}
                onChange={(e) => updateFeature('has_pool', e.target.checked)}
                className="w-5 h-5 text-orange-600 rounded"
              />
              <span className="text-sm font-medium text-gray-700">Swimming Pool</span>
            </label>

            <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-orange-50 transition-colors">
              <input
                type="checkbox"
                checked={features.has_security}
                onChange={(e) => updateFeature('has_security', e.target.checked)}
                className="w-5 h-5 text-orange-600 rounded"
              />
              <span className="text-sm font-medium text-gray-700">24/7 Security</span>
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-200">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Lot Size (Sq. Feet)
            </label>
            <input
              type="number"
              value={features.lot_size}
              onChange={(e) => updateFeature('lot_size', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              required
              min="500"
              step="100"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Parking Spaces
            </label>
            <input
              type="number"
              value={features.garage_spaces}
              onChange={(e) => updateFeature('garage_spaces', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              required
              min="0"
              max="5"
              step="1"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-orange-600 text-white py-4 px-6 rounded-lg font-semibold text-lg hover:bg-orange-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed shadow-md"
        >
          {loading ? 'Calculating Price...' : 'Get Property Estimate'}
        </button>
      </form>
    </div>
  );
}
