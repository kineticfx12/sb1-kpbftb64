/*
  # Create KFP Earning Rules Configuration

  1. New Tables
    - `kfp_earning_rules`
      - `id` (uuid, primary key)
      - `rule_type` (text): Type of earning rule (trade_success, consistency_bonus, monthly_challenge)
      - `title` (text): Display title
      - `description` (text): Rule description
      - `icon` (text): Icon name for display
      - `points_value` (numeric): Points awarded
      - `requirement` (text): Requirement description
      - `is_active` (boolean): Whether rule is active
      - `sort_order` (integer): Display order
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `kfp_earning_rules` table
    - Add policy for public read access
    - Add policy for admin insert/update/delete

  3. Initial Data
    - Insert default earning rules
*/

CREATE TABLE IF NOT EXISTS kfp_earning_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rule_type text NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  icon text DEFAULT 'award',
  points_value numeric NOT NULL DEFAULT 0,
  requirement text,
  is_active boolean DEFAULT true,
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE kfp_earning_rules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active earning rules"
  ON kfp_earning_rules
  FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "Service role can manage earning rules"
  ON kfp_earning_rules
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Insert default earning rules
INSERT INTO kfp_earning_rules (rule_type, title, description, icon, points_value, requirement, is_active, sort_order)
VALUES
  ('trade_success', 'Trade Successfully', 'Earn 1 point for every 10 pips gained in winning trades', 'trending-up', 1, '10 pips', true, 1),
  ('consistency_bonus', 'Consistency Bonus', 'Earn points for maintaining win streaks', 'award', 5, 'Win streak', true, 2),
  ('monthly_challenge', 'Monthly Challenges', 'Complete monthly objectives for bonus points', 'gift', 50, 'Monthly objectives', true, 3)
ON CONFLICT DO NOTHING;
