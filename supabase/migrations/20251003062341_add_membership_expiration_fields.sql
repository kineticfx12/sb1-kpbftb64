/*
  # Add Membership Expiration System

  1. Schema Changes
    - Add `membership_activated_at` (timestamptz) - tracks when current tier was activated
    - Add `membership_expires_at` (timestamptz) - tracks when membership will expire
    - Add `membership_duration_days` (integer, nullable) - duration in days (null = lifetime)
    - Add `auto_downgrade_enabled` (boolean) - toggle for auto-downgrade feature

  2. Indexes
    - Create index on `membership_expires_at` for efficient expiration queries
    - Create index on `membership_activated_at` for reporting

  3. Notes
    - All existing members will have NULL expiration dates (treated as lifetime until admin sets duration)
    - Regular members don't need expiration tracking
    - Admin members are always lifetime (no expiration)
*/

-- Add membership expiration columns to members table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'members' AND column_name = 'membership_activated_at'
  ) THEN
    ALTER TABLE members ADD COLUMN membership_activated_at timestamptz;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'members' AND column_name = 'membership_expires_at'
  ) THEN
    ALTER TABLE members ADD COLUMN membership_expires_at timestamptz;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'members' AND column_name = 'membership_duration_days'
  ) THEN
    ALTER TABLE members ADD COLUMN membership_duration_days integer;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'members' AND column_name = 'auto_downgrade_enabled'
  ) THEN
    ALTER TABLE members ADD COLUMN auto_downgrade_enabled boolean DEFAULT true;
  END IF;
END $$;

-- Create indexes for efficient querying
CREATE INDEX IF NOT EXISTS idx_members_membership_expires_at 
  ON members (membership_expires_at) 
  WHERE membership_expires_at IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_members_membership_activated_at 
  ON members (membership_activated_at) 
  WHERE membership_activated_at IS NOT NULL;

-- Create index for finding members expiring soon
CREATE INDEX IF NOT EXISTS idx_members_expiring_soon 
  ON members (membership_expires_at, member_type) 
  WHERE membership_expires_at IS NOT NULL 
    AND member_type != 'regular' 
    AND member_type != 'admin';

-- Add comment for documentation
COMMENT ON COLUMN members.membership_activated_at IS 'Timestamp when current membership tier was activated';
COMMENT ON COLUMN members.membership_expires_at IS 'Timestamp when membership will expire (NULL = lifetime)';
COMMENT ON COLUMN members.membership_duration_days IS 'Duration of membership in days (NULL = lifetime)';
COMMENT ON COLUMN members.auto_downgrade_enabled IS 'Whether to automatically downgrade to regular when expired';