/*
  # Add lock_from_page field to resource tables

  1. Schema Updates
    - Add `lock_from_page` field to weekly_outlook table
    - Add `lock_from_page` field to daily_outlook table  
    - Add `lock_from_page` field to market_research table
    - Add `lock_from_page` field to modules table
    - Set default value to 0 (no lock)

  2. Data Migration
    - All existing records will have lock_from_page = 0 (no lock)
    - New records can specify custom lock page
*/

-- Add lock_from_page to weekly_outlook
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'weekly_outlook' AND column_name = 'lock_from_page'
  ) THEN
    ALTER TABLE weekly_outlook ADD COLUMN lock_from_page integer DEFAULT 0;
  END IF;
END $$;

-- Add lock_from_page to daily_outlook
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'daily_outlook' AND column_name = 'lock_from_page'
  ) THEN
    ALTER TABLE daily_outlook ADD COLUMN lock_from_page integer DEFAULT 0;
  END IF;
END $$;

-- Add lock_from_page to market_research
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'market_research' AND column_name = 'lock_from_page'
  ) THEN
    ALTER TABLE market_research ADD COLUMN lock_from_page integer DEFAULT 0;
  END IF;
END $$;

-- Add lock_from_page to modules
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'modules' AND column_name = 'lock_from_page'
  ) THEN
    ALTER TABLE modules ADD COLUMN lock_from_page integer DEFAULT 0;
  END IF;
END $$;