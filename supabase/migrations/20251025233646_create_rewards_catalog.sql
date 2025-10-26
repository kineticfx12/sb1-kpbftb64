/*
  # Create Rewards Catalog Table
  
  1. New Tables
    - `rewards_catalog` - Store rewards that users can redeem with KFP points
      - `id` (uuid, primary key)
      - `title` (text) - Reward name
      - `description` (text) - Reward description
      - `points_required` (numeric) - KFP points needed to redeem
      - `image_url` (text) - Image URL for the reward
      - `category` (text) - Category (e.g., Trading Tools, Education, Premium Features)
      - `stock` (integer) - Available quantity (-1 for unlimited)
      - `is_active` (boolean) - Whether reward is currently available
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `rewards_redemptions` - Track user reward redemptions
      - `id` (uuid, primary key)
      - `user_id` (uuid, references members)
      - `reward_id` (uuid, references rewards_catalog)
      - `points_used` (numeric)
      - `status` (text) - Pending/Approved/Delivered/Rejected
      - `notes` (text) - Admin notes or user delivery info
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - NO RLS as specified for Dashboard V2 tables
    - Admin full access via dashboard

  3. Indexes
    - Performance indexes for common queries
*/

-- Create rewards_catalog table
CREATE TABLE IF NOT EXISTS rewards_catalog (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  points_required numeric NOT NULL DEFAULT 0,
  image_url text,
  category text DEFAULT 'General',
  stock integer DEFAULT -1,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_rewards_catalog_active ON rewards_catalog (is_active);
CREATE INDEX IF NOT EXISTS idx_rewards_catalog_category ON rewards_catalog (category);
CREATE INDEX IF NOT EXISTS idx_rewards_catalog_points ON rewards_catalog (points_required);

-- Create rewards_redemptions table
CREATE TABLE IF NOT EXISTS rewards_redemptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES members(id) ON DELETE CASCADE,
  reward_id uuid REFERENCES rewards_catalog(id) ON DELETE CASCADE,
  points_used numeric NOT NULL DEFAULT 0,
  status text DEFAULT 'Pending',
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_rewards_redemptions_user ON rewards_redemptions (user_id);
CREATE INDEX IF NOT EXISTS idx_rewards_redemptions_reward ON rewards_redemptions (reward_id);
CREATE INDEX IF NOT EXISTS idx_rewards_redemptions_status ON rewards_redemptions (status);

-- Insert sample rewards
INSERT INTO rewards_catalog (title, description, points_required, category, stock, is_active) VALUES
('1 Month VIP Extension', 'Extend your VIP membership for 1 additional month', 500, 'Membership', -1, true),
('Premium Trading Strategy PDF', 'Exclusive trading strategies from our top traders', 200, 'Education', -1, true),
('1-on-1 Coaching Session', '60-minute private coaching with expert trader', 1000, 'Coaching', 10, true),
('Advanced Risk Calculator Tool', 'Premium risk management calculator with advanced features', 300, 'Trading Tools', -1, true),
('Custom Trading Bot Setup', 'Personalized trading bot configuration for your strategy', 1500, 'Trading Tools', 5, true)
ON CONFLICT DO NOTHING;