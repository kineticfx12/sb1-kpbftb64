/*
  # Add Member Suspension Fields

  1. New Columns
    - `is_suspended` (boolean, default false) - Member suspension status
    - `suspension_reason` (text, nullable) - Reason for suspension
    - `suspended_at` (timestamp, nullable) - When member was suspended

  2. Security
    - No RLS changes needed as members table already has appropriate policies

  3. Indexes
    - Add index on is_suspended for efficient queries
*/

-- Add suspension fields to members table
DO $$
BEGIN
  -- Add is_suspended column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'members' AND column_name = 'is_suspended'
  ) THEN
    ALTER TABLE members ADD COLUMN is_suspended boolean DEFAULT false;
  END IF;

  -- Add suspension_reason column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'members' AND column_name = 'suspension_reason'
  ) THEN
    ALTER TABLE members ADD COLUMN suspension_reason text;
  END IF;

  -- Add suspended_at column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'members' AND column_name = 'suspended_at'
  ) THEN
    ALTER TABLE members ADD COLUMN suspended_at timestamptz;
  END IF;
END $$;

-- Add index for efficient suspension queries
CREATE INDEX IF NOT EXISTS idx_members_is_suspended ON members(is_suspended) WHERE is_suspended = true;

-- Add constraint to ensure suspension_reason is provided when suspended
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.check_constraints
    WHERE constraint_name = 'members_suspension_reason_check'
  ) THEN
    ALTER TABLE members ADD CONSTRAINT members_suspension_reason_check 
    CHECK (
      (is_suspended = false) OR 
      (is_suspended = true AND suspension_reason IS NOT NULL AND suspension_reason != '')
    );
  END IF;
END $$;