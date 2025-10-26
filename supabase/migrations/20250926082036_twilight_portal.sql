/*
  # Fix Member Registration RLS Policy

  1. Security Updates
    - Add policy to allow anonymous users to register (INSERT)
    - Keep existing policies for authenticated users
    - Ensure new users can create accounts without authentication

  2. Changes
    - Add "Allow user registration" policy for INSERT operations
    - Allow anonymous (unauthenticated) users to insert new member records
    - Maintain security for other operations (SELECT, UPDATE, DELETE)
*/

-- Allow anonymous users to register new accounts
CREATE POLICY "Allow user registration"
  ON members
  FOR INSERT
  TO anon
  WITH CHECK (true);