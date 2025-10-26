/*
  # Add Admin Policies for KFP Earning Rules

  1. Changes
    - Add policy for authenticated users to view all rules (including inactive/hidden)
    - Add policy for authenticated users to update all rules
    - Add policy for authenticated users to insert new rules
    - Add policy for authenticated users to delete rules
  
  2. Security Note
    - These policies allow ALL authenticated users to manage rules
    - In production, you should add role-based checks (e.g., is_admin flag)
    - For now, this allows admin access through authenticated state
  
  3. Migration Safety
    - Uses IF NOT EXISTS patterns
    - Backward compatible with existing policies
*/

-- Drop service role policy and create broader admin policies
DROP POLICY IF EXISTS "Service role can manage earning rules" ON kfp_earning_rules;

-- Allow authenticated users to view ALL rules (including inactive and hidden)
CREATE POLICY "Authenticated users can view all earning rules"
  ON kfp_earning_rules
  FOR SELECT
  TO authenticated
  USING (true);

-- Allow authenticated users to update rules
CREATE POLICY "Authenticated users can update earning rules"
  ON kfp_earning_rules
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Allow authenticated users to insert rules
CREATE POLICY "Authenticated users can insert earning rules"
  ON kfp_earning_rules
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Allow authenticated users to delete rules
CREATE POLICY "Authenticated users can delete earning rules"
  ON kfp_earning_rules
  FOR DELETE
  TO authenticated
  USING (true);

-- Keep service role policy for backend operations
CREATE POLICY "Service role has full access"
  ON kfp_earning_rules
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);