/*
  # Create separate resource tables for better organization

  1. New Tables
    - `weekly_outlook` - Weekly trading outlook content
    - `daily_outlook` - Daily market analysis content  
    - `market_research` - Market research and analysis
    - `modules` - Video modules and tutorials
  
  2. Features
    - Each table has specific fields for its category
    - JSON content storage for flexible editor blocks
    - Cover image support
    - Timestamps for tracking
    
  3. Security
    - No RLS needed - public read access
    - Admin authentication handled at application level
*/

-- Weekly Outlook Table
CREATE TABLE IF NOT EXISTS weekly_outlook (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL,
  cover_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  file_url text
);

-- Daily Outlook Table  
CREATE TABLE IF NOT EXISTS daily_outlook (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL,
  date date NOT NULL,
  cover_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  file_url text
);

-- Market Research Table
CREATE TABLE IF NOT EXISTS market_research (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL,
  cover_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  file_url text
);

-- Modules Table
CREATE TABLE IF NOT EXISTS modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  video_url text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  file_url text
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_weekly_outlook_created_at ON weekly_outlook(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_daily_outlook_date ON daily_outlook(date DESC);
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

CREATE OR REPLACE FUNCTION update_resource_outlooks_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply triggers
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.triggers 
    WHERE trigger_name = 'update_weekly_outlook_updated_at'
  ) THEN
    CREATE TRIGGER update_weekly_outlook_updated_at
      BEFORE UPDATE ON weekly_outlook
      FOR EACH ROW EXECUTE FUNCTION update_resource_updated_at_column();
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.triggers 
    WHERE trigger_name = 'update_daily_outlook_updated_at'
  ) THEN
    CREATE TRIGGER update_daily_outlook_updated_at
      BEFORE UPDATE ON daily_outlook
      FOR EACH ROW EXECUTE FUNCTION update_resource_updated_at_column();
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.triggers 
    WHERE trigger_name = 'update_market_research_updated_at'
  ) THEN
    CREATE TRIGGER update_market_research_updated_at
      BEFORE UPDATE ON market_research
      FOR EACH ROW EXECUTE FUNCTION update_resource_updated_at_column();
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.triggers 
    WHERE trigger_name = 'update_modules_updated_at'
  ) THEN
    CREATE TRIGGER update_modules_updated_at
      BEFORE UPDATE ON modules
      FOR EACH ROW EXECUTE FUNCTION update_resource_updated_at_column();
  END IF;
END $$;

-- Insert sample data for testing
INSERT INTO weekly_outlook (title, content, cover_url) VALUES
('Weekly Market Outlook - Januari 2025', 'Analisis komprehensif pasar untuk minggu ini dengan fokus pada Gold, EUR/USD, dan Bitcoin. Tren bullish masih berlanjut dengan support kuat di level 2650 untuk Gold.', 'https://images.pexels.com/photos/6801648/pexels-photo-6801648.jpeg'),
('Trading Strategy Mingguan', 'Strategi trading untuk minggu ini dengan fokus pada breakout pattern dan momentum trading. Risk management tetap menjadi prioritas utama.', 'https://images.pexels.com/photos/7567443/pexels-photo-7567443.jpeg');

INSERT INTO daily_outlook (title, content, date, cover_url) VALUES
('Daily Analysis - 20 Januari 2025', 'Analisis harian untuk sesi trading hari ini. Gold menunjukkan momentum bullish dengan target 2680. EUR/USD dalam konsolidasi menunggu breakout.', '2025-01-20', 'https://images.pexels.com/photos/6802049/pexels-photo-6802049.jpeg'),
('Market Update Harian', 'Update kondisi pasar terkini dengan analisis teknikal dan fundamental. Perhatikan news release hari ini yang dapat mempengaruhi volatilitas.', '2025-01-19', 'https://images.pexels.com/photos/7567526/pexels-photo-7567526.jpeg');

INSERT INTO market_research (title, content, cover_url) VALUES
('Analisis Fundamental Gold Q1 2025', 'Riset mendalam tentang faktor-faktor yang mempengaruhi harga Gold di kuartal pertama 2025. Inflasi, kebijakan Fed, dan geopolitik menjadi driver utama.', 'https://images.pexels.com/photos/6801874/pexels-photo-6801874.jpeg'),
('Cryptocurrency Market Research', 'Analisis komprehensif pasar cryptocurrency dengan fokus pada Bitcoin dan Ethereum. Adoption institusional terus meningkat.', 'https://images.pexels.com/photos/8369648/pexels-photo-8369648.jpeg');

INSERT INTO modules (title, description, video_url, file_url) VALUES
('Modul 1: Dasar-dasar Trading', 'Pelajari fundamental trading dari nol hingga mahir. Modul ini mencakup analisis teknikal, manajemen risiko, dan psikologi trading.', 'https://www.youtube.com/embed/dQw4w9WgXcQ', null),
('Modul 2: Advanced Chart Patterns', 'Modul lanjutan tentang pattern recognition dan strategi trading berdasarkan chart patterns. Cocok untuk trader intermediate.', 'https://www.youtube.com/embed/dQw4w9WgXcQ', null);