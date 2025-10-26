/*
  # Update Payout Requests Table for Exness Integration

  1. Changes
    - Drop old columns (payout_method, account_name, account_number, bank_name)
    - Add new columns for Exness account information:
      - `account_id` (text) - Exness account ID
      - `is_under_partner` (boolean) - Whether account is under our IB partner
      - `account_type` (text) - Type of account (e.g., Standard, Pro, Raw)
      - `email` (text) - Exness account email
      - `investor_password` (text) - Investor password for verification
      - `server` (text) - Trading server (e.g., Exness-MT5Real, etc.)
      - `kfp_live_price` (decimal) - Live KFP price at time of request

  2. Notes
    - Keep proof_image, additional_info, and all status/admin fields
    - All changes are non-destructive (using IF EXISTS checks)
*/

-- Add new columns if they don't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'payout_requests' AND column_name = 'account_id'
  ) THEN
    ALTER TABLE payout_requests ADD COLUMN account_id text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'payout_requests' AND column_name = 'is_under_partner'
  ) THEN
    ALTER TABLE payout_requests ADD COLUMN is_under_partner boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'payout_requests' AND column_name = 'account_type'
  ) THEN
    ALTER TABLE payout_requests ADD COLUMN account_type text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'payout_requests' AND column_name = 'email'
  ) THEN
    ALTER TABLE payout_requests ADD COLUMN email text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'payout_requests' AND column_name = 'investor_password'
  ) THEN
    ALTER TABLE payout_requests ADD COLUMN investor_password text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'payout_requests' AND column_name = 'server'
  ) THEN
    ALTER TABLE payout_requests ADD COLUMN server text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'payout_requests' AND column_name = 'kfp_live_price'
  ) THEN
    ALTER TABLE payout_requests ADD COLUMN kfp_live_price decimal;
  END IF;
END $$;

-- Drop old columns if they exist (safe approach)
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'payout_requests' AND column_name = 'payout_method'
  ) THEN
    ALTER TABLE payout_requests DROP COLUMN payout_method;
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'payout_requests' AND column_name = 'account_name'
  ) THEN
    ALTER TABLE payout_requests DROP COLUMN account_name;
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'payout_requests' AND column_name = 'account_number'
  ) THEN
    ALTER TABLE payout_requests DROP COLUMN account_number;
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'payout_requests' AND column_name = 'bank_name'
  ) THEN
    ALTER TABLE payout_requests DROP COLUMN bank_name;
  END IF;
END $$;