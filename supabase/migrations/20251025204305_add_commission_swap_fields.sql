/*
  # Add Commission and Swap fields to journal_history

  1. Changes
    - Add `commission` column to journal_history table
    - Add `swap` column to journal_history table
    - Add `position_id` column to journal_history table for MT5 position tracking

  2. Purpose
    - Store full trading data from MT5 imports
    - Track commission fees
    - Track swap/rollover fees
    - Link to original MT5 position ID
*/

-- Add commission field
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'journal_history' AND column_name = 'commission'
  ) THEN
    ALTER TABLE journal_history ADD COLUMN commission numeric DEFAULT 0;
  END IF;
END $$;

-- Add swap field
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'journal_history' AND column_name = 'swap'
  ) THEN
    ALTER TABLE journal_history ADD COLUMN swap numeric DEFAULT 0;
  END IF;
END $$;

-- Add position_id field for MT5 position tracking
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'journal_history' AND column_name = 'position_id'
  ) THEN
    ALTER TABLE journal_history ADD COLUMN position_id text;
  END IF;
END $$;

-- Add close_time field
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'journal_history' AND column_name = 'close_time'
  ) THEN
    ALTER TABLE journal_history ADD COLUMN close_time text;
  END IF;
END $$;

-- Add close_price field
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'journal_history' AND column_name = 'close_price'
  ) THEN
    ALTER TABLE journal_history ADD COLUMN close_price numeric;
  END IF;
END $$;
