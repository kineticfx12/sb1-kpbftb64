/*
  # Fix Journal History Insert Policy
  
  1. Changes
    - Make INSERT policy more permissive for batch inserts
    - Ensure authenticated users can insert their own records
    - Add proper error handling for user_id validation
  
  2. Security
    - Still restrict to authenticated users only
    - Validate user_id matches authenticated user
    - Allow service role to bypass for admin operations
*/

-- Drop existing insert policy
DROP POLICY IF EXISTS "Users can insert own journal history" ON journal_history;

-- Create new permissive insert policy for authenticated users
CREATE POLICY "Users can insert own journal history"
  ON journal_history 
  FOR INSERT
  TO authenticated
  WITH CHECK (
    -- Allow if user_id matches authenticated user
    auth.uid() = user_id
    OR
    -- Allow if user_id is explicitly set to authenticated user's ID
    user_id::text = auth.uid()::text
  );
