/*
  # Disable RLS for redeem_requests table
  
  1. Changes
    - Disable Row Level Security on redeem_requests table
    - Drop all existing policies to ensure no restrictions
  
  2. Notes
    - This allows full access to redeem_requests without authentication checks
*/

-- Disable RLS on redeem_requests
ALTER TABLE redeem_requests DISABLE ROW LEVEL SECURITY;

-- Drop all existing policies
DROP POLICY IF EXISTS "Allow authenticated update redeem requests" ON redeem_requests;
DROP POLICY IF EXISTS "Allow insert redeem requests" ON redeem_requests;
DROP POLICY IF EXISTS "Allow public read redeem requests" ON redeem_requests;
