/*
  # Create trade_evaluations table

  1. New Tables
    - `trade_evaluations`
      - `id` (uuid, primary key)
      - `trade_id` (uuid, foreign key to journal_entries)
      - `emotional_state` (text)
      - `market_condition` (text)
      - `entry_timing` (text)
      - `risk_management` (text)
      - `strategy_adherence` (text)
      - `lesson_learned` (text)
      - `improvement_plan` (text)
      - `overall_rating` (integer, 1-10)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
  2. Indexes
    - Index on trade_id for better performance
  3. Triggers
    - Auto-update updated_at timestamp
*/

CREATE TABLE IF NOT EXISTS trade_evaluations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  trade_id uuid NOT NULL REFERENCES journal_entries(id) ON DELETE CASCADE,
  emotional_state text,
  market_condition text,
  entry_timing text,
  risk_management text,
  strategy_adherence text,
  lesson_learned text,
  improvement_plan text,
  overall_rating integer CHECK (overall_rating >= 1 AND overall_rating <= 10),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_trade_evaluations_trade_id ON trade_evaluations(trade_id);

-- Create trigger for updated_at
CREATE OR REPLACE FUNCTION update_trade_evaluations_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_trade_evaluations_updated_at
  BEFORE UPDATE ON trade_evaluations
  FOR EACH ROW
  EXECUTE FUNCTION update_trade_evaluations_updated_at();