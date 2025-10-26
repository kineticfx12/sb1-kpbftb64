/*
  # Disable RLS for KFP Earning Rules

  1. Changes
    - Disable Row Level Security on kfp_earning_rules table
    - Remove all existing policies
  
  2. Security Note
    - This allows unrestricted access to the table
    - All authenticated and anonymous users can read/write
    - Only do this if you have application-level security
  
  3. Migration Safety
    - Drops all policies first
    - Then disables RLS
*/

-- Drop all policies
DROP POLICY IF EXISTS "Anyone can view active and visible earning rules" ON kfp_earning_rules;
DROP POLICY IF EXISTS "Authenticated users can view all earning rules" ON kfp_earning_rules;
DROP POLICY IF EXISTS "Authenticated users can update earning rules" ON kfp_earning_rules;
DROP POLICY IF EXISTS "Authenticated users can insert earning rules" ON kfp_earning_rules;
DROP POLICY IF EXISTS "Authenticated users can delete earning rules" ON kfp_earning_rules;
DROP POLICY IF EXISTS "Service role has full access" ON kfp_earning_rules;

-- Disable RLS
ALTER TABLE kfp_earning_rules DISABLE ROW LEVEL SECURITY;