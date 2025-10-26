/*
  # Create Journal Summary Table

  1. New Tables
    - `journal_summary`
      - Stores aggregated statistics per user
      - Auto-calculated from journal_history
      - Includes all MT5 report metrics

  2. Purpose
    - Fast statistics retrieval without recalculating
    - Support thousands of trades efficiently
    - MT5-compatible report generation
*/

CREATE TABLE IF NOT EXISTS journal_summary (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES members(id) ON DELETE CASCADE,

  -- Basic Metrics
  total_profit numeric NOT NULL DEFAULT 0,
  total_loss numeric NOT NULL DEFAULT 0,
  net_profit numeric NOT NULL DEFAULT 0,

  -- Performance Ratios
  profit_factor numeric DEFAULT 0,
  win_rate numeric DEFAULT 0,
  recovery_factor numeric DEFAULT 0,
  sharpe_ratio numeric DEFAULT 0,
  expected_payoff numeric DEFAULT 0,

  -- Trade Counts
  total_trades bigint NOT NULL DEFAULT 0,
  win_trades bigint NOT NULL DEFAULT 0,
  loss_trades bigint NOT NULL DEFAULT 0,
  long_trades bigint NOT NULL DEFAULT 0,
  short_trades bigint NOT NULL DEFAULT 0,
  long_trades_won bigint NOT NULL DEFAULT 0,
  short_trades_won bigint NOT NULL DEFAULT 0,

  -- Extremes
  largest_profit_trade numeric DEFAULT 0,
  largest_loss_trade numeric DEFAULT 0,
  average_profit_trade numeric DEFAULT 0,
  average_loss_trade numeric DEFAULT 0,

  -- Drawdown
  balance_drawdown_absolute numeric DEFAULT 0,
  balance_drawdown_relative numeric DEFAULT 0,
  balance_drawdown_maximal numeric DEFAULT 0,

  -- Consecutive Streaks
  max_consecutive_wins bigint DEFAULT 0,
  max_consecutive_losses bigint DEFAULT 0,
  max_consecutive_profit numeric DEFAULT 0,
  max_consecutive_loss numeric DEFAULT 0,
  average_consecutive_wins bigint DEFAULT 0,
  average_consecutive_losses bigint DEFAULT 0,

  -- Timestamps
  last_calculated_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create unique index on user_id (one summary per user)
CREATE UNIQUE INDEX IF NOT EXISTS idx_journal_summary_user
  ON journal_summary(user_id);

-- Enable RLS
ALTER TABLE journal_summary ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own summary"
  ON journal_summary FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own summary"
  ON journal_summary FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own summary"
  ON journal_summary FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own summary"
  ON journal_summary FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);
