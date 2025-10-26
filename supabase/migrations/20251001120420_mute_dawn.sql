/*
  # Add New Resource Tables

  1. New Tables
    - `fajar_modules` - Fajar Modul & Analyst content
    - `mrboogang_modules` - Mrboogang Modul & Analyst content  
    - `money_risk_modules` - Money & Risk Management content
    - `business_modules` - Business Management content

  2. Security
    - Enable RLS on all new tables
    - Add policies for public read access

  3. Features
    - Rich content support with JSONB
    - Lock system for premium content
    - Publish/hide functionality
    - Cover image support
*/

-- Fajar Modules Table
CREATE TABLE IF NOT EXISTS fajar_modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text DEFAULT '',
  content text DEFAULT '[]',
  cover_url text,
  file_url text,
  lock_from_page integer DEFAULT 0,
  is_published boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Mrboogang Modules Table
CREATE TABLE IF NOT EXISTS mrboogang_modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text DEFAULT '',
  content text DEFAULT '[]',
  cover_url text,
  file_url text,
  lock_from_page integer DEFAULT 0,
  is_published boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Money & Risk Management Modules Table
CREATE TABLE IF NOT EXISTS money_risk_modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text DEFAULT '',
  content text DEFAULT '[]',
  cover_url text,
  file_url text,
  lock_from_page integer DEFAULT 0,
  is_published boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Business Management Modules Table
CREATE TABLE IF NOT EXISTS business_modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text DEFAULT '',
  content text DEFAULT '[]',
  cover_url text,
  file_url text,
  lock_from_page integer DEFAULT 0,
  is_published boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE fajar_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE mrboogang_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE money_risk_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE business_modules ENABLE ROW LEVEL SECURITY;

-- Add RLS policies for public read access
CREATE POLICY "Public can read published fajar modules"
  ON fajar_modules
  FOR SELECT
  USING (is_published = true);

CREATE POLICY "Public can read published mrboogang modules"
  ON mrboogang_modules
  FOR SELECT
  USING (is_published = true);

CREATE POLICY "Public can read published money risk modules"
  ON money_risk_modules
  FOR SELECT
  USING (is_published = true);

CREATE POLICY "Public can read published business modules"
  ON business_modules
  FOR SELECT
  USING (is_published = true);

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_fajar_modules_published ON fajar_modules (is_published) WHERE is_published = true;
CREATE INDEX IF NOT EXISTS idx_fajar_modules_created_at ON fajar_modules (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_mrboogang_modules_published ON mrboogang_modules (is_published) WHERE is_published = true;
CREATE INDEX IF NOT EXISTS idx_mrboogang_modules_created_at ON mrboogang_modules (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_money_risk_modules_published ON money_risk_modules (is_published) WHERE is_published = true;
CREATE INDEX IF NOT EXISTS idx_money_risk_modules_created_at ON money_risk_modules (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_business_modules_published ON business_modules (is_published) WHERE is_published = true;
CREATE INDEX IF NOT EXISTS idx_business_modules_created_at ON business_modules (created_at DESC);

-- Add update triggers
CREATE OR REPLACE FUNCTION update_fajar_modules_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION update_mrboogang_modules_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION update_money_risk_modules_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION update_business_modules_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_fajar_modules_updated_at
  BEFORE UPDATE ON fajar_modules
  FOR EACH ROW
  EXECUTE FUNCTION update_fajar_modules_updated_at();

CREATE TRIGGER update_mrboogang_modules_updated_at
  BEFORE UPDATE ON mrboogang_modules
  FOR EACH ROW
  EXECUTE FUNCTION update_mrboogang_modules_updated_at();

CREATE TRIGGER update_money_risk_modules_updated_at
  BEFORE UPDATE ON money_risk_modules
  FOR EACH ROW
  EXECUTE FUNCTION update_money_risk_modules_updated_at();

CREATE TRIGGER update_business_modules_updated_at
  BEFORE UPDATE ON business_modules
  FOR EACH ROW
  EXECUTE FUNCTION update_business_modules_updated_at();