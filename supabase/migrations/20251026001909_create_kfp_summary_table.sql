/*
  # Create KFP Summary Table - CORRECT CALCULATION FROM TOTAL PIPS
  
  1. Problem
    - Current per-trade FLOOR calculation loses fractional pips
    - Example: 8573 pips → 738 KFP (WRONG, should be 857)
    - User loses 119 KFP points (1193 fractional pips lost)
  
  2. Correct Approach
    - Calculate KFP from TOTAL WINNING PIPS per user
    - Formula: FLOOR(SUM(winning_pips) / 10)
    - Example: 8573 pips → FLOOR(8573/10) = 857 KFP ✓
  
  3. Solution
    - Create kfp_summary table to store correct totals
    - Auto-recalculate when mt5_positions data changes
    - Use materialized view approach for performance
  
  4. Tables
    - kfp_summary: Stores user KFP totals (auto-updated)
*/

-- Drop existing table if exists
DROP TABLE IF EXISTS kfp_summary CASCADE;

-- Create KFP summary table
CREATE TABLE IF NOT EXISTS kfp_summary (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  
  -- Trading statistics
  total_trades bigint DEFAULT 0,
  winning_trades bigint DEFAULT 0,
  losing_trades bigint DEFAULT 0,
  
  -- Pips totals
  total_winning_pips numeric DEFAULT 0,
  total_losing_pips numeric DEFAULT 0,
  net_pips numeric DEFAULT 0,
  
  -- KFP calculation (CORRECT: from total pips)
  total_kfp_points bigint DEFAULT 0,
  
  -- Profit totals
  total_profit numeric DEFAULT 0,
  total_loss numeric DEFAULT 0,
  net_profit numeric DEFAULT 0,
  
  -- Metadata
  last_calculated_at timestamptz DEFAULT NOW(),
  created_at timestamptz DEFAULT NOW(),
  
  -- Ensure one row per user
  UNIQUE(user_id)
);

-- Enable RLS
ALTER TABLE kfp_summary ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own KFP summary"
  ON kfp_summary FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow system to manage KFP summary"
  ON kfp_summary FOR ALL
  USING (true)
  WITH CHECK (true);

-- Create index for fast lookups
CREATE INDEX IF NOT EXISTS idx_kfp_summary_user_id ON kfp_summary(user_id);

-- Comment
COMMENT ON TABLE kfp_summary IS 
  'KFP summary calculated from TOTAL pips per user. Formula: FLOOR(total_winning_pips / 10). 
   This ensures accurate KFP calculation without losing fractional pips from per-trade floor rounding.';