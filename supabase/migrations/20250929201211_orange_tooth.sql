/*
  # Create Resource Outlook System

  1. New Tables
    - `resource_outlooks`
      - `id` (uuid, primary key)
      - `title` (text)
      - `category` (text) - weekly, daily, research, modules
      - `content_json` (jsonb) - editor content in JSON format
      - `cover_url` (text, optional)
      - `is_published` (boolean)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Disable RLS on new table for simplicity
    - Add indexes for performance

  3. Sample Data
    - Insert sample outlooks for testing
*/

-- Create resource_outlooks table
CREATE TABLE IF NOT EXISTS resource_outlooks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  category text NOT NULL CHECK (category IN ('weekly', 'daily', 'research', 'modules')),
  content_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  cover_url text,
  is_published boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_resource_outlooks_category ON resource_outlooks(category);
CREATE INDEX IF NOT EXISTS idx_resource_outlooks_published ON resource_outlooks(is_published) WHERE is_published = true;
CREATE INDEX IF NOT EXISTS idx_resource_outlooks_created_at ON resource_outlooks(created_at DESC);

-- Create trigger for updated_at
CREATE OR REPLACE FUNCTION update_resource_outlooks_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_resource_outlooks_updated_at
  BEFORE UPDATE ON resource_outlooks
  FOR EACH ROW
  EXECUTE FUNCTION update_resource_outlooks_updated_at();

-- Disable RLS on the new table
ALTER TABLE resource_outlooks DISABLE ROW LEVEL SECURITY;

-- Insert sample data
INSERT INTO resource_outlooks (title, category, content_json, cover_url) VALUES
(
  'Weekly Outlook - Minggu ke-3 Januari 2025',
  'weekly',
  '[
    {
      "id": "block1",
      "type": "heading",
      "data": {
        "text": "WEEKLY OUTLOOK - MINGGU KE-3 JANUARI 2025",
        "level": 1,
        "alignment": "center"
      }
    },
    {
      "id": "block2",
      "type": "paragraph",
      "data": {
        "text": "Minggu ini, pasar forex menunjukkan volatilitas tinggi dengan beberapa event ekonomi penting yang akan mempengaruhi pergerakan mata uang utama.",
        "alignment": "left"
      }
    },
    {
      "id": "block3",
      "type": "heading",
      "data": {
        "text": "ANALISIS TEKNIKAL XAUUSD",
        "level": 2,
        "alignment": "left"
      }
    },
    {
      "id": "block4",
      "type": "paragraph",
      "data": {
        "text": "Gold (XAUUSD) saat ini berada dalam tren bullish dengan support kuat di level 2650. Target bullish berikutnya adalah 2680-2700.",
        "alignment": "left"
      }
    }
  ]'::jsonb,
  'https://images.pexels.com/photos/6801648/pexels-photo-6801648.jpeg'
),
(
  'Daily Outlook - XAUUSD Bullish Momentum',
  'daily',
  '[
    {
      "id": "block1",
      "type": "heading",
      "data": {
        "text": "DAILY OUTLOOK - XAUUSD BULLISH MOMENTUM",
        "level": 1,
        "alignment": "center"
      }
    },
    {
      "id": "block2",
      "type": "paragraph",
      "data": {
        "text": "Hari ini Gold menunjukkan momentum bullish yang kuat setelah break dari resistance 2650. Peluang buy masih terbuka dengan target 2670.",
        "alignment": "left"
      }
    }
  ]'::jsonb,
  'https://images.pexels.com/photos/730547/pexels-photo-730547.jpeg'
),
(
  'Market Research - Fed Rate Impact Analysis',
  'research',
  '[
    {
      "id": "block1",
      "type": "heading",
      "data": {
        "text": "MARKET RESEARCH - FED RATE IMPACT ANALYSIS",
        "level": 1,
        "alignment": "center"
      }
    },
    {
      "id": "block2",
      "type": "paragraph",
      "data": {
        "text": "Analisis mendalam tentang dampak keputusan Fed Rate terhadap pasar forex dan komoditas. Riset ini mencakup historical data dan proyeksi ke depan.",
        "alignment": "left"
      }
    }
  ]'::jsonb,
  'https://images.pexels.com/photos/6801874/pexels-photo-6801874.jpeg'
),
(
  'Trading Psychology Module - Part 1',
  'modules',
  '[
    {
      "id": "block1",
      "type": "heading",
      "data": {
        "text": "TRADING PSYCHOLOGY MODULE - PART 1",
        "level": 1,
        "alignment": "center"
      }
    },
    {
      "id": "block2",
      "type": "paragraph",
      "data": {
        "text": "Modul pembelajaran tentang psikologi trading yang penting untuk kesuksesan jangka panjang. Pelajari cara mengendalikan emosi dan disiplin trading.",
        "alignment": "left"
      }
    }
  ]'::jsonb,
  'https://images.pexels.com/photos/6801642/pexels-photo-6801642.jpeg'
);