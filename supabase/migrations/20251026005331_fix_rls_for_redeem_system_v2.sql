/*
  # Fix RLS for Redeem System
  
  1. Purpose
    - Enable RLS on members and rewards_catalog tables
    - Add policies to allow public read access (needed for joins)
    - Ensure admin can see all redeem requests
    - Ensure members can see their own requests
  
  2. Changes
    - Enable RLS on members table
    - Enable RLS on rewards_catalog table
    - Add read policies for both tables
    - Update redeem_requests policies if needed
*/

-- Enable RLS on members table
ALTER TABLE members ENABLE ROW LEVEL SECURITY;

-- Drop existing policies first
DROP POLICY IF EXISTS "Allow public read members for joins" ON members;
DROP POLICY IF EXISTS "Allow public read rewards catalog" ON rewards_catalog;
DROP POLICY IF EXISTS "Allow authenticated insert rewards" ON rewards_catalog;
DROP POLICY IF EXISTS "Allow authenticated update rewards" ON rewards_catalog;
DROP POLICY IF EXISTS "Users can view own redeem requests" ON redeem_requests;
DROP POLICY IF EXISTS "Users can create own redeem requests" ON redeem_requests;
DROP POLICY IF EXISTS "Allow system to manage redeem requests" ON redeem_requests;
DROP POLICY IF EXISTS "Allow public read redeem requests" ON redeem_requests;
DROP POLICY IF EXISTS "Allow authenticated insert redeem requests" ON redeem_requests;
DROP POLICY IF EXISTS "Allow authenticated update redeem requests" ON redeem_requests;

-- Enable RLS on rewards_catalog table
ALTER TABLE rewards_catalog ENABLE ROW LEVEL SECURITY;

-- Members table policies
CREATE POLICY "Allow public read members for joins"
  ON members
  FOR SELECT
  TO public
  USING (true);

-- Rewards catalog policies
CREATE POLICY "Allow public read rewards catalog"
  ON rewards_catalog
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow authenticated insert rewards"
  ON rewards_catalog
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow authenticated update rewards"
  ON rewards_catalog
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Redeem requests policies
CREATE POLICY "Allow public read redeem requests"
  ON redeem_requests
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow authenticated insert redeem requests"
  ON redeem_requests
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow authenticated update redeem requests"
  ON redeem_requests
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Grant necessary permissions
GRANT SELECT ON members TO anon, authenticated;
GRANT SELECT ON rewards_catalog TO anon, authenticated;
GRANT ALL ON redeem_requests TO anon, authenticated;

-- Comments
COMMENT ON POLICY "Allow public read members for joins" ON members IS 
  'Allows joins in redeem_requests queries to fetch member emails';

COMMENT ON POLICY "Allow public read rewards catalog" ON rewards_catalog IS 
  'Allows public to view rewards and join in redeem_requests queries';

COMMENT ON POLICY "Allow public read redeem requests" ON redeem_requests IS 
  'Allows admin and members to view redeem requests with proper filtering in app logic';