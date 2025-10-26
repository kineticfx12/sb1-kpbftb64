/*
  # Disable RLS for Membership History Table

  1. Changes
    - Disable Row Level Security on membership_history table
    - This allows the app to insert history records when updating member types
    
  2. Security Notes
    - Application-level security is implemented through custom auth
    - Only admin users can access the admin panel to make changes
*/

-- Disable RLS on membership_history table
ALTER TABLE membership_history DISABLE ROW LEVEL SECURITY;

-- Drop all existing policies
DROP POLICY IF EXISTS "Anyone can read membership history" ON membership_history;
DROP POLICY IF EXISTS "Service role can manage membership history" ON membership_history;
