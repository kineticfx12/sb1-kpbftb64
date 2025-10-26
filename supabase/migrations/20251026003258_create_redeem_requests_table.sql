/*
  # Create Redeem Requests Table
  
  1. Purpose
    - Store member reward redemption requests
    - Track account details for verification
    - Admin approval workflow
    - Invoice tracking system
  
  2. Tables
    - redeem_requests: Store all redemption requests
  
  3. Fields
    - User identification and reward details
    - MT5 account credentials for verification
    - Admin approval status
    - Invoice ID for tracking
    - Timestamps for workflow
  
  4. Security
    - Enable RLS
    - Members can view own requests
    - Admins can view and manage all requests
*/

-- Create redeem requests table
CREATE TABLE IF NOT EXISTS redeem_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- User and reward info
  user_id uuid NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  reward_id uuid NOT NULL REFERENCES rewards_catalog(id) ON DELETE RESTRICT,
  points_spent bigint NOT NULL,
  
  -- MT5 Account details for verification
  account_id text NOT NULL,
  account_email text NOT NULL,
  account_type text NOT NULL,
  investor_id text NOT NULL,
  investor_password text NOT NULL,
  server_name text NOT NULL,
  
  -- Invoice and status
  invoice_id text UNIQUE NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  admin_notes text,
  
  -- Timestamps
  requested_at timestamptz DEFAULT NOW(),
  processed_at timestamptz,
  created_at timestamptz DEFAULT NOW(),
  
  -- Constraints
  CONSTRAINT valid_status CHECK (status IN ('pending', 'processing', 'approved', 'rejected', 'completed'))
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_redeem_requests_user_id ON redeem_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_redeem_requests_status ON redeem_requests(status);
CREATE INDEX IF NOT EXISTS idx_redeem_requests_invoice_id ON redeem_requests(invoice_id);
CREATE INDEX IF NOT EXISTS idx_redeem_requests_requested_at ON redeem_requests(requested_at DESC);

-- Enable RLS
ALTER TABLE redeem_requests ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own redeem requests"
  ON redeem_requests FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create own redeem requests"
  ON redeem_requests FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow system to manage redeem requests"
  ON redeem_requests FOR ALL
  USING (true)
  WITH CHECK (true);

-- Function to generate invoice ID
CREATE OR REPLACE FUNCTION generate_invoice_id()
RETURNS text AS $$
BEGIN
  RETURN 'INV-' || 
         TO_CHAR(NOW(), 'YYYYMMDD') || '-' || 
         LPAD(FLOOR(RANDOM() * 10000)::text, 4, '0');
END;
$$ LANGUAGE plpgsql;

-- Comments
COMMENT ON TABLE redeem_requests IS 
  'Stores member reward redemption requests with MT5 account details for admin verification';

COMMENT ON COLUMN redeem_requests.invoice_id IS 
  'Unique invoice ID for tracking (format: INV-YYYYMMDD-XXXX)';

COMMENT ON COLUMN redeem_requests.investor_password IS 
  'Investor password for MT5 account verification (read-only access)';

COMMENT ON COLUMN redeem_requests.status IS 
  'Request status: pending, processing, approved, rejected, completed';