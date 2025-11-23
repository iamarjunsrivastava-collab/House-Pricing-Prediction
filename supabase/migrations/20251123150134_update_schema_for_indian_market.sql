/*
  # Update Schema for Indian Real Estate Market

  ## Overview
  This migration updates the house pricing schema to be tailored for the Indian real estate market.
  Adds city/location selection, property type, amenities, and adjusts price scale for Indian markets.

  ## Changes

  ### New Columns in `housing_data`
  - `city` (text) - Indian city name (Mumbai, Bangalore, Delhi, Hyderabad, etc.)
  - `property_type` (text) - Type of property (Apartment, Villa, Bungalow, Flat, Studio)
  - `has_parking` (boolean) - Dedicated parking space availability
  - `has_gym` (boolean) - Gym facility in society/building
  - `has_pool` (boolean) - Swimming pool facility
  - `has_security` (boolean) - 24/7 security system
  - `floor_level` (integer) - Floor number (ground, 1st, 2nd, etc.)
  - `facing` (text) - Direction facing (North, South, East, West, NorthEast, etc.)

  ## Security
  - RLS policies remain unchanged and secure
*/

ALTER TABLE housing_data ADD COLUMN IF NOT EXISTS city text DEFAULT 'Mumbai';
ALTER TABLE housing_data ADD COLUMN IF NOT EXISTS property_type text DEFAULT 'Apartment';
ALTER TABLE housing_data ADD COLUMN IF NOT EXISTS has_parking boolean DEFAULT true;
ALTER TABLE housing_data ADD COLUMN IF NOT EXISTS has_gym boolean DEFAULT true;
ALTER TABLE housing_data ADD COLUMN IF NOT EXISTS has_pool boolean DEFAULT false;
ALTER TABLE housing_data ADD COLUMN IF NOT EXISTS has_security boolean DEFAULT true;
ALTER TABLE housing_data ADD COLUMN IF NOT EXISTS floor_level integer DEFAULT 5;
ALTER TABLE housing_data ADD COLUMN IF NOT EXISTS facing text DEFAULT 'East';