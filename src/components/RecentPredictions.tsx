import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Prediction, HousingData } from '../types/housing';
import { History, Clock } from 'lucide-react';

interface PredictionWithData extends Prediction {
  housing_data: HousingData;
}

export function RecentPredictions() {
  const [predictions, setPredictions] = useState<PredictionWithData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPredictions();

    const subscription = supabase
      .channel('predictions_changes')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'predictions' }, () => {
        loadPredictions();
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const loadPredictions = async () => {
    try {
      const { data, error } = await supabase
        .from('predictions')
        .select(`
          *,
          housing_data (*)
        `)
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;
      setPredictions(data as unknown as PredictionWithData[] || []);
    } catch (error) {
      console.error('Error loading predictions:', error);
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

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-IN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-8">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (predictions.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-gray-100 rounded-lg">
            <History className="w-6 h-6 text-gray-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800">Recent Predictions</h2>
        </div>
        <p className="text-gray-500 text-center py-8">No predictions yet. Make your first prediction above!</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-orange-100 rounded-lg">
          <History className="w-6 h-6 text-orange-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Prediction History</h2>
          <p className="text-sm text-gray-600">Latest {predictions.length} predictions</p>
        </div>
      </div>

      <div className="space-y-3">
        {predictions.map((prediction) => (
          <div
            key={prediction.id}
            className="border border-orange-200 rounded-lg p-4 hover:shadow-md hover:border-orange-300 transition-all bg-gradient-to-r from-white to-orange-50"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <p className="text-2xl font-bold text-orange-600 mb-1">
                  {formatPrice(prediction.predicted_price)}
                </p>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Clock className="w-4 h-4" />
                  <span>{formatDate(prediction.created_at)}</span>
                </div>
              </div>
              <div className="text-right">
                <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold ${
                  prediction.confidence_score >= 85
                    ? 'bg-green-50 text-green-700'
                    : prediction.confidence_score >= 75
                    ? 'bg-yellow-50 text-yellow-700'
                    : 'bg-orange-50 text-orange-700'
                }`}>
                  {prediction.confidence_score.toFixed(1)}% accurate
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 pt-3 border-t border-gray-100">
              <div>
                <p className="text-xs text-gray-500">City</p>
                <p className="text-sm font-semibold text-gray-700">{prediction.housing_data.city}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Type</p>
                <p className="text-sm font-semibold text-gray-700">{prediction.housing_data.property_type}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Size</p>
                <p className="text-sm font-semibold text-gray-700">{prediction.housing_data.square_footage} Sq.Ft</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">BHK</p>
                <p className="text-sm font-semibold text-gray-700">{prediction.housing_data.bedrooms}BHK</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Built</p>
                <p className="text-sm font-semibold text-gray-700">{prediction.housing_data.year_built}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
