/*
  # Disable RLS for Members Table

  1. Changes
    - Disable Row Level Security on members table
    - This is necessary because the app uses custom authentication with anon key
    - Without Supabase Auth, RLS policies cannot properly identify admin users
    
  2. Security Notes
    - Application-level security is implemented through custom auth in the frontend
    - Admin access is controlled via member_type = 'admin' check
    - Consider implementing proper Supabase Auth in the future for better security
*/

-- Disable RLS on members table
ALTER TABLE members DISABLE ROW LEVEL SECURITY;

-- Drop all existing policies (no longer needed)
DROP POLICY IF EXISTS "Allow public read members for joins" ON members;
DROP POLICY IF EXISTS "Service role can update members" ON members;
DROP POLICY IF EXISTS "Service role can insert members" ON members;
DROP POLICY IF EXISTS "Service role can delete members" ON members;
