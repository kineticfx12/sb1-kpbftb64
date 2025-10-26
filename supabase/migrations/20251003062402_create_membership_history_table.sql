/*
  # Create Membership History Tracking Table

  1. New Table
    - `membership_history`
      - `id` (uuid, primary key)
      - `member_id` (uuid, foreign key to members)
      - `action` (text) - upgraded/downgraded/extended/expired/activated
      - `from_type` (text) - previous member type
      - `to_type` (text) - new member type
      - `duration_days` (integer, nullable) - duration set for this action
      - `activated_at` (timestamptz) - activation timestamp for this change
      - `expires_at` (timestamptz, nullable) - expiration timestamp (null = lifetime)
      - `performed_by` (text) - who performed the action (admin email or 'system')
      - `notes` (text) - additional notes or reason
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on table
    - Members can read their own history
    - Admins can read all history

  3. Indexes
    - Index on member_id for fast lookups
    - Index on created_at for chronological queries
    - Index on action for filtering by action type
*/

-- Create membership_history table
CREATE TABLE IF NOT EXISTS membership_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  action text NOT NULL CHECK (action IN ('upgraded', 'downgraded', 'extended', 'expired', 'activated', 'lifetime_set')),
  from_type text NOT NULL CHECK (from_type IN ('regular', 'pro', 'advance', 'priority', 'admin')),
  to_type text NOT NULL CHECK (to_type IN ('regular', 'pro', 'advance', 'priority', 'admin')),
  duration_days integer,
  activated_at timestamptz,
  expires_at timestamptz,
  performed_by text NOT NULL DEFAULT 'system',
  notes text,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE membership_history ENABLE ROW LEVEL SECURITY;

-- Create indexes for efficient querying
CREATE INDEX IF NOT EXISTS idx_membership_history_member_id 
  ON membership_history (member_id);

CREATE INDEX IF NOT EXISTS idx_membership_history_created_at 
  ON membership_history (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_membership_history_action 
  ON membership_history (action);

CREATE INDEX IF NOT EXISTS idx_membership_history_member_action 
  ON membership_history (member_id, action, created_at DESC);

-- RLS Policies

-- Members can read their own history
CREATE POLICY "Members can read own history"
  ON membership_history
  FOR SELECT
  TO authenticated
  USING (
    member_id IN (
      SELECT id FROM members WHERE email = current_user
    )
  );

-- Admins can read all history
CREATE POLICY "Admins can read all history"
  ON membership_history
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM members 
      WHERE email = current_user 
      AND member_type = 'admin'
    )
  );

-- System (via service role) can insert history records
CREATE POLICY "System can insert history"
  ON membership_history
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Add helpful comments
COMMENT ON TABLE membership_history IS 'Tracks all membership type changes, upgrades, downgrades, and expirations';
COMMENT ON COLUMN membership_history.action IS 'Type of action: upgraded, downgraded, extended, expired, activated, lifetime_set';
COMMENT ON COLUMN membership_history.performed_by IS 'Email of admin who performed action, or "system" for automatic actions';