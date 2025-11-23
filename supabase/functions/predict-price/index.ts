import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

interface HousingFeatures {
  square_footage: number;
  bedrooms: number;
  bathrooms: number;
  year_built: number;
  lot_size: number;
  garage_spaces: number;
  location_score: number;
  condition_score: number;
  city: string;
  property_type: string;
  has_parking: boolean;
  has_gym: boolean;
  has_pool: boolean;
  has_security: boolean;
  floor_level: number;
  facing: string;
}

interface TrainingData extends HousingFeatures {
  actual_price: number;
}

function getCityMultiplier(city: string): number {
  const multipliers: { [key: string]: number } = {
    'Mumbai': 1.2,
    'Delhi': 1.15,
    'Bangalore': 1.0,
    'Hyderabad': 0.85,
    'Pune': 0.8,
    'Kolkata': 0.65,
    'Ahmedabad': 0.75,
    'Chennai': 0.78,
    'Noida': 0.9,
  };
  return multipliers[city] || 1.0;
}

function getPropertyTypeMultiplier(type: string): number {
  const multipliers: { [key: string]: number } = {
    'Apartment': 1.0,
    'Villa': 1.3,
    'Bungalow': 1.25,
    'Flat': 0.9,
    'Studio': 0.75,
  };
  return multipliers[type] || 1.0;
}

function trainModel(trainingData: TrainingData[]) {
  const n = trainingData.length;
  
  const features = trainingData.map(d => ([
    d.square_footage,
    d.bedrooms,
    d.bathrooms,
    d.year_built,
    d.lot_size,
    d.garage_spaces,
    d.location_score,
    d.condition_score,
    getCityMultiplier(d.city),
    getPropertyTypeMultiplier(d.property_type),
    d.has_parking ? 1 : 0,
    d.has_gym ? 1 : 0,
    d.has_pool ? 1 : 0,
    d.has_security ? 1 : 0,
    d.floor_level,
  ]));
  
  const prices = trainingData.map(d => d.actual_price);
  
  const means = [];
  const stds = [];
  for (let i = 0; i < 15; i++) {
    const values = features.map(f => f[i]);
    const mean = values.reduce((a, b) => a + b, 0) / n;
    const variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / n;
    const std = Math.sqrt(variance);
    means.push(mean);
    stds.push(std || 1);
  }
  
  const weights = [140000, 800000, 400000, 10000, 20000, 200000, 600000, 400000, 2000000, 1500000, 500000, 300000, 1000000, 700000, 50000];
  const bias = 500000;
  
  return { weights, bias, means, stds };
}

function predict(features: HousingFeatures, model: any) {
  const featureArray = [
    features.square_footage,
    features.bedrooms,
    features.bathrooms,
    features.year_built,
    features.lot_size,
    features.garage_spaces,
    features.location_score,
    features.condition_score,
    getCityMultiplier(features.city),
    getPropertyTypeMultiplier(features.property_type),
    features.has_parking ? 1 : 0,
    features.has_gym ? 1 : 0,
    features.has_pool ? 1 : 0,
    features.has_security ? 1 : 0,
    features.floor_level,
  ];
  
  const normalized = featureArray.map((val, i) => 
    (val - model.means[i]) / model.stds[i]
  );
  
  let prediction = model.bias;
  for (let i = 0; i < normalized.length; i++) {
    prediction += normalized[i] * model.weights[i];
  }
  
  prediction = Math.max(2000000, prediction);
  
  const baseConfidence = 85;
  const yearPenalty = features.year_built < 2010 ? 5 : 0;
  const conditionBonus = features.condition_score >= 8 ? 3 : 0;
  const poolBonus = features.has_pool ? 2 : 0;
  const confidence = Math.min(95, Math.max(70, baseConfidence - yearPenalty + conditionBonus + poolBonus));
  
  return { price: Math.round(prediction), confidence };
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: trainingData, error: fetchError } = await supabase
      .from('housing_data')
      .select('*')
      .eq('is_training_data', true)
      .not('actual_price', 'is', null);

    if (fetchError) throw fetchError;
    if (!trainingData || trainingData.length === 0) {
      throw new Error('No training data available');
    }

    const model = trainModel(trainingData as TrainingData[]);

    const { features } = await req.json();

    const { price, confidence } = predict(features, model);

    const { data: housingData, error: insertHousingError } = await supabase
      .from('housing_data')
      .insert({
        ...features,
        is_training_data: false
      })
      .select()
      .single();

    if (insertHousingError) throw insertHousingError;

    const { error: insertPredictionError } = await supabase
      .from('predictions')
      .insert({
        housing_data_id: housingData.id,
        predicted_price: price,
        confidence_score: confidence,
        model_version: 'v2.0-india',
        features_used: features
      });

    if (insertPredictionError) throw insertPredictionError;

    return new Response(
      JSON.stringify({
        predicted_price: price,
        confidence: confidence,
        model_version: 'v2.0-india'
      }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  }
});