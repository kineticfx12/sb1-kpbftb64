/*
  # Fix Redeem Requests RLS for Custom Auth
  
  1. Problem
    - App uses custom auth (localStorage) not Supabase auth
    - Users connect as anon role, not authenticated
    - INSERT policy only allows authenticated role
  
  2. Solution
    - Update INSERT policy to allow anon role
    - Keep security by validating user_id exists in members table
*/

-- Drop existing INSERT policy
DROP POLICY IF EXISTS "Allow authenticated insert redeem requests" ON redeem_requests;

-- Create new policy that allows anon with validation
CREATE POLICY "Allow insert redeem requests"
  ON redeem_requests
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    -- Verify user_id exists in members table
    EXISTS (
      SELECT 1 FROM members WHERE id = redeem_requests.user_id
    )
  );

-- Also ensure anon can call the necessary functions
GRANT EXECUTE ON FUNCTION generate_invoice_id TO anon;
GRANT EXECUTE ON FUNCTION deduct_kfp_on_submission TO anon;

COMMENT ON POLICY "Allow insert redeem requests" ON redeem_requests IS
  'Allows anon and authenticated users to insert redeem requests if user_id exists in members table. Required for custom auth system.';