export interface HousingData {
  id: string;
  square_footage: number;
  bedrooms: number;
  bathrooms: number;
  year_built: number;
  lot_size: number;
  garage_spaces: number;
  location_score: number;
  condition_score: number;
  actual_price?: number;
  is_training_data: boolean;
  created_at: string;
  city: string;
  property_type: string;
  has_parking: boolean;
  has_gym: boolean;
  has_pool: boolean;
  has_security: boolean;
  floor_level: number;
  facing: string;
}

export interface Prediction {
  id: string;
  housing_data_id: string;
  predicted_price: number;
  confidence_score: number;
  model_version: string;
  features_used: HousingFeatures;
  created_at: string;
}

export interface HousingFeatures {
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

export interface PredictionResult {
  predicted_price: number;
  confidence: number;
  model_version: string;
  input_data?: HousingFeatures;
}

export const INDIAN_CITIES = ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Pune', 'Kolkata', 'Ahmedabad', 'Chennai', 'Noida'];
export const PROPERTY_TYPES = ['Apartment', 'Villa', 'Bungalow', 'Flat', 'Studio'];
export const FACING_DIRECTIONS = ['North', 'South', 'East', 'West', 'NorthEast', 'NorthWest', 'SouthEast', 'SouthWest'];
