/*
  # Add KFP (Kinetic Family Points) Column

  1. Changes
    - Add `kfp` column to `mt5_positions` table
    - KFP = Pips (for winning trades)
    - KFP = 0 (for losing trades)
    - Type: numeric to support decimal values
  
  2. Notes
    - 1 pip = 1 KFP for winning trades
    - KFP is calculated automatically during import
    - Used for gamification and progress tracking
*/

-- Add KFP column to mt5_positions
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'mt5_positions' AND column_name = 'kfp'
  ) THEN
    ALTER TABLE mt5_positions ADD COLUMN kfp numeric DEFAULT 0;
  END IF;
END $$;

-- Add KFP column to journal_history (backward compatibility)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'journal_history' AND column_name = 'kfp'
  ) THEN
    ALTER TABLE journal_history ADD COLUMN kfp numeric DEFAULT 0;
  END IF;
END $$;