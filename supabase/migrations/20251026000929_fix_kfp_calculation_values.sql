/*
  # Fix KFP Calculation Values
  
  1. Problem
    - Some trades have incorrect KFP values stored in database
    - KFP is stored as 1:1 with pips instead of 1:10 ratio
    - Example: 350 pips stored as 350 KFP instead of 35 KFP
  
  2. Solution
    - Recalculate all KFP values using correct formula: FLOOR(ABS(pips) / 10)
    - Only for winning trades (profit > 0)
    - Losing trades should have KFP = 0
  
  3. Changes
    - Update all mt5_positions records with corrected KFP values
    - Formula: KFP = FLOOR(ABS(pips) / 10) for profit > 0, else 0
*/

-- Recalculate KFP for all positions
UPDATE mt5_positions
SET kfp = CASE
  WHEN profit > 0 THEN FLOOR(ABS(pips) / 10)
  ELSE 0
END
WHERE kfp != CASE
  WHEN profit > 0 THEN FLOOR(ABS(pips) / 10)
  ELSE 0
END;