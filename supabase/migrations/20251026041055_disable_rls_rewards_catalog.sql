/*
  # Disable RLS for Rewards Catalog Tables

  1. Changes
    - Disable Row Level Security on rewards_catalog table
    - Disable Row Level Security on rewards_redemptions table
    - Drop any existing policies
  
  2. Security Note
    - This allows unrestricted access to both tables
    - All authenticated and anonymous users can read/write
    - Application-level security should be implemented
  
  3. Migration Safety
    - Uses IF EXISTS patterns
    - Drops all policies first
    - Then disables RLS
*/

-- Drop all policies on rewards_catalog
DROP POLICY IF EXISTS "Anyone can view active rewards" ON rewards_catalog;
DROP POLICY IF EXISTS "Authenticated users can view all rewards" ON rewards_catalog;
DROP POLICY IF EXISTS "Authenticated users can manage rewards" ON rewards_catalog;
DROP POLICY IF EXISTS "Service role has full access" ON rewards_catalog;

-- Drop all policies on rewards_redemptions
DROP POLICY IF EXISTS "Users can view own redemptions" ON rewards_redemptions;
DROP POLICY IF EXISTS "Users can create redemptions" ON rewards_redemptions;
DROP POLICY IF EXISTS "Authenticated users can manage redemptions" ON rewards_redemptions;
DROP POLICY IF EXISTS "Service role has full access" ON rewards_redemptions;

-- Disable RLS on both tables
ALTER TABLE rewards_catalog DISABLE ROW LEVEL SECURITY;
ALTER TABLE rewards_redemptions DISABLE ROW LEVEL SECURITY;