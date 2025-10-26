/*
  # Add Admin Update Members Policy

  1. Changes
    - Add RLS policy to allow service role (admin) to update members table
    - This enables admin to change member types, membership duration, and other member fields
    
  2. Security
    - Only service_role can update members
    - All other roles have read-only access
*/

-- Drop existing policies if any (to avoid conflicts)
DROP POLICY IF EXISTS "Service role can update members" ON members;
DROP POLICY IF EXISTS "Service role can insert members" ON members;
DROP POLICY IF EXISTS "Service role can delete members" ON members;

-- Create comprehensive policies for service role (admin operations)
CREATE POLICY "Service role can update members"
  ON members
  FOR UPDATE
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role can insert members"
  ON members
  FOR INSERT
  TO service_role
  WITH CHECK (true);

CREATE POLICY "Service role can delete members"
  ON members
  FOR DELETE
  TO service_role
  USING (true);
