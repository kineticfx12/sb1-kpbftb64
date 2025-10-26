/*
  # Add Status Field to Journal Entries

  1. New Column
    - `status` (text) - Trading status: SL, TP, BE, CL, CP
    - Add constraint to ensure only valid status values

  2. Update Logic
    - SL (Stop Loss) = Loss
    - CL (Close Loss) = Loss  
    - TP (Take Profit) = Profit
    - BE (Break Even) = Neutral
    - CP (Close Profit) = Profit
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'journal_entries' AND column_name = 'status'
  ) THEN
    ALTER TABLE journal_entries ADD COLUMN status text DEFAULT 'TP';
  END IF;
END $$;

-- Add constraint for valid status values
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'journal_entries_status_check'
  ) THEN
    ALTER TABLE journal_entries 
    ADD CONSTRAINT journal_entries_status_check 
    CHECK (status = ANY (ARRAY['SL'::text, 'TP'::text, 'BE'::text, 'CL'::text, 'CP'::text]));
  END IF;
END $$;