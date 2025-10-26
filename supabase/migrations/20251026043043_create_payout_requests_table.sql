/*
  # Create Payout Requests Table

  1. New Tables
    - `payout_requests`
      - `id` (uuid, primary key)
      - `user_id` (text) - member ID
      - `user_email` (text) - member email
      - `kfp_points` (decimal) - KFP points to payout
      - `payout_method` (text) - payment method (e.g., Bank Transfer, PayPal, etc.)
      - `account_name` (text) - account holder name
      - `account_number` (text) - account/wallet number
      - `bank_name` (text) - bank name (optional)
      - `additional_info` (text) - additional information
      - `proof_image` (text) - base64 encoded proof image (optional)
      - `status` (text) - Pending, Approved, Rejected
      - `admin_notes` (text) - admin notes
      - `rejection_reason` (text) - reason for rejection
      - `processed_by` (text) - admin who processed
      - `processed_at` (timestamptz) - when processed
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - RLS disabled for easier access
*/

CREATE TABLE IF NOT EXISTS payout_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL,
  user_email text NOT NULL,
  kfp_points decimal NOT NULL,
  payout_method text NOT NULL,
  account_name text NOT NULL,
  account_number text NOT NULL,
  bank_name text,
  additional_info text,
  proof_image text,
  status text DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected')),
  admin_notes text,
  rejection_reason text,
  processed_by text,
  processed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Disable RLS
ALTER TABLE payout_requests DISABLE ROW LEVEL SECURITY;

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_payout_requests_user_email ON payout_requests(user_email);
CREATE INDEX IF NOT EXISTS idx_payout_requests_status ON payout_requests(status);
CREATE INDEX IF NOT EXISTS idx_payout_requests_created_at ON payout_requests(created_at DESC);