/*
  # Disable RLS for Resource Tables

  1. Changes
    - Disable Row Level Security on business_modules table
    - Disable Row Level Security on money_risk_modules table
    - Disable Row Level Security on mrboogang_modules table
    
  2. Reason
    - Application uses custom authentication with anon key
    - RLS policies block legitimate access since there's no Supabase Auth
    - Application-level security controls access through member_type checks
    
  3. Security Notes
    - Access to resources is controlled by member_type in the frontend
    - Only logged-in members can access resource pages
    - Each resource type has role-based access control in the UI
*/

-- Disable RLS on business_modules table
ALTER TABLE business_modules DISABLE ROW LEVEL SECURITY;

-- Disable RLS on money_risk_modules table
ALTER TABLE money_risk_modules DISABLE ROW LEVEL SECURITY;

-- Disable RLS on mrboogang_modules table
ALTER TABLE mrboogang_modules DISABLE ROW LEVEL SECURITY;

-- Drop any existing policies to clean up
DROP POLICY IF EXISTS "Anyone can read business modules" ON business_modules;
DROP POLICY IF EXISTS "Service role can manage business modules" ON business_modules;
DROP POLICY IF EXISTS "Anyone can read money risk modules" ON money_risk_modules;
DROP POLICY IF EXISTS "Service role can manage money risk modules" ON money_risk_modules;
DROP POLICY IF EXISTS "Anyone can read mrboogang modules" ON mrboogang_modules;
DROP POLICY IF EXISTS "Service role can manage mrboogang modules" ON mrboogang_modules;
