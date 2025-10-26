/*
  # Add Time Field to Journal Entries

  1. Changes
    - Add `time` column (text) to store entry time in HH:MM format
    - Add `timezone` column (text) to store timezone info (default: 'Asia/Jakarta')
    - Add index on (trading_account_id, date, time) for efficient sorting

  2. Notes
    - Existing entries will have NULL time initially
    - Time format: HH:MM (24-hour format)
    - Timezone stored for future reference and conversion needs
*/

-- Add time column to journal_entries
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'journal_entries' AND column_name = 'time'
  ) THEN
    ALTER TABLE journal_entries ADD COLUMN time text;
  END IF;
END $$;

-- Add timezone column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'journal_entries' AND column_name = 'timezone'
  ) THEN
    ALTER TABLE journal_entries ADD COLUMN timezone text DEFAULT 'Asia/Jakarta';
  END IF;
END $$;

-- Create index for efficient sorting by date and time
CREATE INDEX IF NOT EXISTS idx_journal_entries_datetime 
  ON journal_entries (trading_account_id, date, time);

-- Add comments for documentation
COMMENT ON COLUMN journal_entries.time IS 'Entry time in HH:MM format (24-hour)';
COMMENT ON COLUMN journal_entries.timezone IS 'Timezone for the entry (default: Asia/Jakarta UTC+7)';