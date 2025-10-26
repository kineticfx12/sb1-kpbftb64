/*
  # Create Resource Tables for Member Area

  1. New Tables
    - `weekly_outlook`
      - `id` (uuid, primary key)
      - `title` (text, not null)
      - `content` (text, not null)
      - `cover_url` (text, optional)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    - `daily_outlook`
      - `id` (uuid, primary key)
      - `title` (text, not null)
      - `content` (text, not null)
      - `date` (date, not null)
      - `cover_url` (text, optional)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    - `market_research`
      - `id` (uuid, primary key)
      - `title` (text, not null)
      - `content` (text, not null)
      - `cover_url` (text, optional)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    - `modules`
      - `id` (uuid, primary key)
      - `title` (text, not null)
      - `description` (text, not null)
      - `video_url` (text, not null)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
  2. Indexes
    - Performance indexes for date and created_at columns
  3. Triggers
    - Auto-update updated_at column on record changes
*/

-- Weekly Outlook Table
CREATE TABLE IF NOT EXISTS weekly_outlook (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL,
  cover_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Daily Outlook Table
CREATE TABLE IF NOT EXISTS daily_outlook (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL,
  date date NOT NULL,
  cover_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Market Research Table
CREATE TABLE IF NOT EXISTS market_research (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL,
  cover_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Modules Table
CREATE TABLE IF NOT EXISTS modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  video_url text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_daily_outlook_date ON daily_outlook(date DESC);
CREATE INDEX IF NOT EXISTS idx_weekly_outlook_created_at ON weekly_outlook(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_market_research_created_at ON market_research(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_modules_created_at ON modules(created_at DESC);

-- Create update triggers
CREATE OR REPLACE FUNCTION update_resource_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_weekly_outlook_updated_at BEFORE UPDATE ON weekly_outlook FOR EACH ROW EXECUTE FUNCTION update_resource_updated_at_column();
CREATE TRIGGER update_daily_outlook_updated_at BEFORE UPDATE ON daily_outlook FOR EACH ROW EXECUTE FUNCTION update_resource_updated_at_column();
CREATE TRIGGER update_market_research_updated_at BEFORE UPDATE ON market_research FOR EACH ROW EXECUTE FUNCTION update_resource_updated_at_column();
CREATE TRIGGER update_modules_updated_at BEFORE UPDATE ON modules FOR EACH ROW EXECUTE FUNCTION update_resource_updated_at_column();