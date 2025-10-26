/*
  # Create Claim Rewards System

  1. New Tables
    - `claim_rewards` - Store member reward claim requests
      - `id` (uuid, primary key)
      - `user_id` (uuid, references members)
      - `reward_id` (uuid, references rewards_catalog)
      - `points_used` (numeric) - KFP points deducted
      - `proof_image_url` (text) - URL to uploaded proof image
      - `proof_link` (text) - Link provided by member
      - `additional_info` (text) - Additional information from member
      - `status` (text) - Pending/Approved/Rejected/Completed
      - `admin_notes` (text) - Notes from admin
      - `rejection_reason` (text) - Reason for rejection
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
      - `processed_at` (timestamptz) - When admin processed the request
      - `processed_by` (text) - Admin email who processed

  2. Security
    - NO RLS for Dashboard V2 tables
    - All access controlled at application level

  3. Indexes
    - Performance indexes for common queries
*/

-- Create claim_rewards table
CREATE TABLE IF NOT EXISTS claim_rewards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES members(id) ON DELETE CASCADE,
  reward_id uuid REFERENCES rewards_catalog(id) ON DELETE CASCADE,
  points_used numeric NOT NULL DEFAULT 0,
  proof_image_url text,
  proof_link text,
  additional_info text,
  status text DEFAULT 'Pending',
  admin_notes text,
  rejection_reason text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  processed_at timestamptz,
  processed_by text
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_claim_rewards_user ON claim_rewards (user_id);
CREATE INDEX IF NOT EXISTS idx_claim_rewards_reward ON claim_rewards (reward_id);
CREATE INDEX IF NOT EXISTS idx_claim_rewards_status ON claim_rewards (status);
CREATE INDEX IF NOT EXISTS idx_claim_rewards_created ON claim_rewards (created_at DESC);

-- Disable RLS (as per Dashboard V2 pattern)
ALTER TABLE claim_rewards DISABLE ROW LEVEL SECURITY;