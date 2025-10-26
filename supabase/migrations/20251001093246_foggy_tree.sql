/*
  # Add is_published field to resource tables

  1. Schema Updates
    - Add `is_published` field to all resource tables
    - Set default value to true for existing records
    - Add index for better query performance

  2. Tables Updated
    - `weekly_outlook` - Add is_published boolean field
    - `daily_outlook` - Add is_published boolean field  
    - `market_research` - Add is_published boolean field
    - `modules` - Add is_published boolean field
    - `chart_pattern_modules` - Add is_published boolean field
    - `smc_modules` - Add is_published boolean field

  3. Security
    - No RLS changes needed as admin controls visibility
*/

-- Add is_published field to weekly_outlook
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'weekly_outlook' AND column_name = 'is_published'
  ) THEN
    ALTER TABLE weekly_outlook ADD COLUMN is_published boolean DEFAULT true;
  END IF;
END $$;

-- Add is_published field to daily_outlook
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'daily_outlook' AND column_name = 'is_published'
  ) THEN
    ALTER TABLE daily_outlook ADD COLUMN is_published boolean DEFAULT true;
  END IF;
END $$;

-- Add is_published field to market_research
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'market_research' AND column_name = 'is_published'
  ) THEN
    ALTER TABLE market_research ADD COLUMN is_published boolean DEFAULT true;
  END IF;
END $$;

-- Add is_published field to modules
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'modules' AND column_name = 'is_published'
  ) THEN
    ALTER TABLE modules ADD COLUMN is_published boolean DEFAULT true;
  END IF;
END $$;

-- Add is_published field to chart_pattern_modules
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'chart_pattern_modules' AND column_name = 'is_published'
  ) THEN
    ALTER TABLE chart_pattern_modules ADD COLUMN is_published boolean DEFAULT true;
  END IF;
END $$;

-- Add is_published field to smc_modules
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'smc_modules' AND column_name = 'is_published'
  ) THEN
    ALTER TABLE smc_modules ADD COLUMN is_published boolean DEFAULT true;
  END IF;
END $$;

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_weekly_outlook_published ON weekly_outlook(is_published) WHERE is_published = true;
CREATE INDEX IF NOT EXISTS idx_daily_outlook_published ON daily_outlook(is_published) WHERE is_published = true;
CREATE INDEX IF NOT EXISTS idx_market_research_published ON market_research(is_published) WHERE is_published = true;
CREATE INDEX IF NOT EXISTS idx_modules_published ON modules(is_published) WHERE is_published = true;
CREATE INDEX IF NOT EXISTS idx_chart_pattern_modules_published ON chart_pattern_modules(is_published) WHERE is_published = true;
CREATE INDEX IF NOT EXISTS idx_smc_modules_published ON smc_modules(is_published) WHERE is_published = true;