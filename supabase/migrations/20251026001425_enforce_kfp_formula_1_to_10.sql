/*
  # Enforce KFP Formula 1:10 with Database Trigger
  
  1. Purpose
    - ENFORCE KFP calculation formula: 10 pips = 1 KFP point
    - Automatically calculate KFP before INSERT or UPDATE
    - Ensure data integrity across ALL members
    - Prevent manual errors or incorrect calculations
  
  2. Formula Details
    - For WINNING trades (profit > 0): KFP = FLOOR(ABS(pips) / 10)
    - For LOSING trades (profit <= 0): KFP = 0
    - Examples:
      * 10 pips = 1 KFP
      * 50 pips = 5 KFP
      * 235 pips = 23 KFP
      * 350 pips = 35 KFP
      * 999 pips = 99 KFP
      * -50 pips (loss) = 0 KFP
  
  3. Implementation
    - Create trigger function to auto-calculate KFP
    - Apply trigger on INSERT and UPDATE operations
    - Overrides any manually provided KFP value
    - Ensures 100% accuracy for all future data
  
  4. Tables Affected
    - mt5_positions (primary trading data)
    - journal_history (legacy/backup data)
*/

-- ==================================================
-- FUNCTION: Auto-calculate KFP based on profit and pips
-- ==================================================

CREATE OR REPLACE FUNCTION calculate_kfp_automatically()
RETURNS TRIGGER AS $$
BEGIN
  -- Formula: 10 pips = 1 KFP point
  -- Only for winning trades (profit > 0)
  
  IF NEW.profit > 0 THEN
    -- Calculate KFP: FLOOR(ABS(pips) / 10)
    NEW.kfp := FLOOR(ABS(COALESCE(NEW.pips, 0)) / 10);
  ELSE
    -- Losing trades get 0 KFP
    NEW.kfp := 0;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ==================================================
-- TRIGGER: Apply KFP calculation on mt5_positions
-- ==================================================

-- Drop existing trigger if exists
DROP TRIGGER IF EXISTS trigger_calculate_kfp_mt5_positions ON mt5_positions;

-- Create trigger for INSERT and UPDATE
CREATE TRIGGER trigger_calculate_kfp_mt5_positions
  BEFORE INSERT OR UPDATE OF profit, pips
  ON mt5_positions
  FOR EACH ROW
  EXECUTE FUNCTION calculate_kfp_automatically();

-- ==================================================
-- TRIGGER: Apply KFP calculation on journal_history
-- ==================================================

-- Drop existing trigger if exists
DROP TRIGGER IF EXISTS trigger_calculate_kfp_journal_history ON journal_history;

-- Create trigger for INSERT and UPDATE
CREATE TRIGGER trigger_calculate_kfp_journal_history
  BEFORE INSERT OR UPDATE OF profit, pips
  ON journal_history
  FOR EACH ROW
  EXECUTE FUNCTION calculate_kfp_automatically();

-- ==================================================
-- COMMENT: Document the formula for reference
-- ==================================================

COMMENT ON FUNCTION calculate_kfp_automatically() IS 
  'Auto-calculates KFP (Kinetic Family Points) using formula: 10 pips = 1 KFP point. 
   Formula: KFP = FLOOR(ABS(pips) / 10) for winning trades (profit > 0), else 0.
   Examples: 350 pips = 35 KFP, 100 pips = 10 KFP, 23 pips = 2 KFP.';

COMMENT ON TRIGGER trigger_calculate_kfp_mt5_positions ON mt5_positions IS
  'Automatically enforces KFP formula (1:10 ratio) on INSERT/UPDATE operations';

COMMENT ON TRIGGER trigger_calculate_kfp_journal_history ON journal_history IS
  'Automatically enforces KFP formula (1:10 ratio) on INSERT/UPDATE operations';