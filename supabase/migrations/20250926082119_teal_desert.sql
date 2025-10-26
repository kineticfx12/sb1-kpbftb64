/*
  # Fix Member Registration RLS Policy

  1. Security Updates
    - Drop existing conflicting policies
    - Add proper policy for anonymous user registration
    - Maintain security for other operations

  2. Changes
    - Allow anonymous users to INSERT new member records
    - Keep existing policies for authenticated operations
*/

-- Drop the existing insert policy that might be conflicting
DROP POLICY IF EXISTS "Allow user registration" ON members;

-- Create a new policy that explicitly allows anonymous registration
CREATE POLICY "Enable registration for anonymous users"
  ON members
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- Ensure the policy for authenticated users to read their own data exists
CREATE POLICY "Users can read own profile" 
  ON members 
  FOR SELECT 
  TO authenticated 
  USING (auth.uid()::text = id::text);

-- Ensure the policy for authenticated users to update their own data exists  
CREATE POLICY "Users can update own profile"
  ON members
  FOR UPDATE
  TO authenticated
  USING (auth.uid()::text = id::text)
  WITH CHECK (auth.uid()::text = id::text);