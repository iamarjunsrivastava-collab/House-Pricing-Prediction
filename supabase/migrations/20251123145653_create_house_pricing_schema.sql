/*
  # House Pricing Prediction Schema

  ## Overview
  This migration creates the database structure for a house pricing prediction application.
  It includes tables for storing housing data samples and prediction history.

  ## New Tables
  
  ### `housing_data`
  Stores training data and user-submitted house information:
  - `id` (uuid, primary key) - Unique identifier for each record
  - `square_footage` (integer) - Total square footage of the house
  - `bedrooms` (integer) - Number of bedrooms
  - `bathrooms` (numeric) - Number of bathrooms (can be decimal for half baths)
  - `year_built` (integer) - Year the house was constructed
  - `lot_size` (integer) - Lot size in square feet
  - `garage_spaces` (integer) - Number of garage spaces
  - `location_score` (integer) - Location quality score (1-10)
  - `condition_score` (integer) - House condition score (1-10)
  - `actual_price` (numeric) - Actual sale price (null for prediction requests)
  - `is_training_data` (boolean) - Whether this is training data or user input
  - `created_at` (timestamptz) - When the record was created
  
  ### `predictions`
  Stores prediction results and history:
  - `id` (uuid, primary key) - Unique identifier for each prediction
  - `housing_data_id` (uuid, foreign key) - Reference to the housing data used
  - `predicted_price` (numeric) - ML model's predicted price
  - `confidence_score` (numeric) - Model confidence percentage
  - `model_version` (text) - Version of the ML model used
  - `features_used` (jsonb) - Snapshot of features used for prediction
  - `created_at` (timestamptz) - When prediction was made

  ## Security
  - Enable RLS on all tables
  - Allow public read access to housing data (for training/display)
  - Allow public insert for new predictions and data submissions
  - Restrict updates and deletes to maintain data integrity
*/

CREATE TABLE IF NOT EXISTS housing_data (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  square_footage integer NOT NULL CHECK (square_footage > 0),
  bedrooms integer NOT NULL CHECK (bedrooms >= 0),
  bathrooms numeric(3,1) NOT NULL CHECK (bathrooms >= 0),
  year_built integer NOT NULL CHECK (year_built >= 1800 AND year_built <= 2100),
  lot_size integer NOT NULL CHECK (lot_size > 0),
  garage_spaces integer NOT NULL DEFAULT 0 CHECK (garage_spaces >= 0),
  location_score integer NOT NULL CHECK (location_score >= 1 AND location_score <= 10),
  condition_score integer NOT NULL CHECK (condition_score >= 1 AND condition_score <= 10),
  actual_price numeric(12,2) CHECK (actual_price >= 0),
  is_training_data boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS predictions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  housing_data_id uuid NOT NULL REFERENCES housing_data(id) ON DELETE CASCADE,
  predicted_price numeric(12,2) NOT NULL,
  confidence_score numeric(5,2) NOT NULL CHECK (confidence_score >= 0 AND confidence_score <= 100),
  model_version text NOT NULL DEFAULT 'v1.0',
  features_used jsonb NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE housing_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE predictions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view housing data"
  ON housing_data FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert housing data"
  ON housing_data FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can view predictions"
  ON predictions FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert predictions"
  ON predictions FOR INSERT
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_housing_data_training ON housing_data(is_training_data);
CREATE INDEX IF NOT EXISTS idx_predictions_housing_data ON predictions(housing_data_id);
CREATE INDEX IF NOT EXISTS idx_housing_data_created ON housing_data(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_predictions_created ON predictions(created_at DESC);