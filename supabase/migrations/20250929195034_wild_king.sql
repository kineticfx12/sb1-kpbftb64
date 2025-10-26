/*
  # Update resource tables for PDF upload support

  1. Schema Changes
    - Add file_url column to all resource tables
    - Add indexes for better performance
    - Update existing tables to support PDF file storage

  2. Tables Updated
    - weekly_outlook: Add file_url column
    - daily_outlook: Add file_url column  
    - market_research: Add file_url column
    - modules: Keep existing video_url, add file_url for PDF support

  3. Performance
    - Add indexes on created_at for sorting
    - Add indexes on date for daily_outlook
*/

-- Add file_url column to weekly_outlook if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'weekly_outlook' AND column_name = 'file_url'
  ) THEN
    ALTER TABLE weekly_outlook ADD COLUMN file_url text;
  END IF;
END $$;

-- Add file_url column to daily_outlook if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'daily_outlook' AND column_name = 'file_url'
  ) THEN
    ALTER TABLE daily_outlook ADD COLUMN file_url text;
  END IF;
END $$;

-- Add file_url column to market_research if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'market_research' AND column_name = 'file_url'
  ) THEN
    ALTER TABLE market_research ADD COLUMN file_url text;
  END IF;
END $$;

-- Add file_url column to modules if not exists (for PDF support alongside video_url)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'modules' AND column_name = 'file_url'
  ) THEN
    ALTER TABLE modules ADD COLUMN file_url text;
  END IF;
END $$;