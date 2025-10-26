/*
  # Add is_hidden field to KFP Earning Rules

  1. Changes
    - Add `is_hidden` (boolean) to `kfp_earning_rules` table
      - Default: false (visible)
      - Allows admin to hide rules from member view
  
  2. Policy Update
    - Update public view policy to exclude hidden rules
    - Only show rules that are both active AND not hidden
  
  3. Migration Safety
    - Uses IF NOT EXISTS pattern
    - Backward compatible (default false)
*/

-- Add is_hidden column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'kfp_earning_rules' AND column_name = 'is_hidden'
  ) THEN
    ALTER TABLE kfp_earning_rules ADD COLUMN is_hidden boolean DEFAULT false;
  END IF;
END $$;

-- Drop existing policy
DROP POLICY IF EXISTS "Anyone can view active earning rules" ON kfp_earning_rules;

-- Create new policy that respects both is_active and is_hidden
CREATE POLICY "Anyone can view active and visible earning rules"
  ON kfp_earning_rules
  FOR SELECT
  TO anon, authenticated
  USING (is_active = true AND is_hidden = false);