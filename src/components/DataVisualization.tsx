import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { HousingData } from '../types/housing';
import { BarChart3, Database } from 'lucide-react';

export function DataVisualization() {
  const [data, setData] = useState<HousingData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const { data: housingData, error } = await supabase
        .from('housing_data')
        .select('*')
        .eq('is_training_data', true)
        .order('actual_price', { ascending: true });

      if (error) throw error;
      setData(housingData || []);
    } catch (error) {
      console.error('Error loading data:', error);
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

  const groupedByCity = data.reduce((acc, curr) => {
    if (!acc[curr.city]) acc[curr.city] = [];
    acc[curr.city].push(curr);
    return acc;
  }, {} as Record<string, HousingData[]>);

  const stats = data.reduce(
    (acc, curr) => ({
      avgPrice: acc.avgPrice + (curr.actual_price || 0) / data.length,
      avgSqFt: acc.avgSqFt + curr.square_footage / data.length,
      avgBedrooms: acc.avgBedrooms + curr.bedrooms / data.length,
    }),
    { avgPrice: 0, avgSqFt: 0, avgBedrooms: 0 }
  );

  const cityStats = Object.entries(groupedByCity).map(([city, properties]) => ({
    city,
    count: properties.length,
    avgPrice: properties.reduce((sum, p) => sum + (p.actual_price || 0), 0) / properties.length,
  }));

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-8">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-8">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-blue-100 rounded-lg">
          <BarChart3 className="w-6 h-6 text-blue-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Market Analysis</h2>
          <p className="text-sm text-gray-600">Data from {data.length} properties across Indian markets</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-5">
          <p className="text-sm font-medium text-gray-600 mb-1">Average Price</p>
          <p className="text-2xl font-bold text-blue-600">{formatPrice(stats.avgPrice)}</p>
        </div>
        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-5">
          <p className="text-sm font-medium text-gray-600 mb-1">Average Size</p>
          <p className="text-2xl font-bold text-green-600">{Math.round(stats.avgSqFt)} Sq. Ft</p>
        </div>
        <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-5">
          <p className="text-sm font-medium text-gray-600 mb-1">Average Bedrooms</p>
          <p className="text-2xl font-bold text-orange-600">{stats.avgBedrooms.toFixed(1)}</p>
        </div>
      </div>

      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Prices by City</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {cityStats.sort((a, b) => b.avgPrice - a.avgPrice).map(({ city, count, avgPrice }) => (
            <div key={city} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-2">
                <p className="font-semibold text-gray-800">{city}</p>
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">{count} properties</span>
              </div>
              <p className="text-xl font-bold text-orange-600">{formatPrice(avgPrice)}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2 mb-4 pt-4 border-t border-gray-200">
        <Database className="w-5 h-5 text-gray-600" />
        <h3 className="text-lg font-semibold text-gray-800">Complete Dataset</h3>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b-2 border-gray-200">
              <th className="text-left py-3 px-4 font-semibold text-gray-600">City</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-600">Type</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-600">Sq Ft</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-600">BHK</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-600">Year</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-600">Amenities</th>
              <th className="text-right py-3 px-4 font-semibold text-gray-600">Price</th>
            </tr>
          </thead>
          <tbody>
            {data.map((house) => (
              <tr key={house.id} className="border-b border-gray-100 hover:bg-orange-50 transition-colors">
                <td className="py-3 px-4 text-gray-700 font-medium">{house.city}</td>
                <td className="py-3 px-4 text-gray-700">{house.property_type}</td>
                <td className="py-3 px-4 text-gray-700">{house.square_footage}</td>
                <td className="py-3 px-4 text-gray-700">{house.bedrooms}BHK</td>
                <td className="py-3 px-4 text-gray-700">{house.year_built}</td>
                <td className="py-3 px-4 text-gray-700">
                  <div className="flex gap-1">
                    {house.has_parking && <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded">P</span>}
                    {house.has_gym && <span className="text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded">G</span>}
                    {house.has_pool && <span className="text-xs bg-cyan-100 text-cyan-700 px-1.5 py-0.5 rounded">Pl</span>}
                    {house.has_security && <span className="text-xs bg-yellow-100 text-yellow-700 px-1.5 py-0.5 rounded">S</span>}
                  </div>
                </td>
                <td className="py-3 px-4 text-right font-semibold text-orange-600">
                  {house.actual_price ? formatPrice(house.actual_price) : 'N/A'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
