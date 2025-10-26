/*
  # Disable RLS for Members Table

  1. Changes
    - Disable Row Level Security on members table
    - Drop all existing RLS policies
    - Allow direct access to members table without RLS restrictions

  2. Security
    - RLS disabled for easier development
    - Direct table access allowed
*/

-- Disable RLS on members table
ALTER TABLE members DISABLE ROW LEVEL SECURITY;

-- Drop all existing policies
DROP POLICY IF EXISTS "Admin can manage all members" ON members;
DROP POLICY IF EXISTS "Admin can read all members" ON members;
DROP POLICY IF EXISTS "Enable registration for anonymous users" ON members;
DROP POLICY IF EXISTS "Members can read own data" ON members;
DROP POLICY IF EXISTS "Members can update own data" ON members;
DROP POLICY IF EXISTS "Users can read own profile" ON members;
DROP POLICY IF EXISTS "Users can update own profile" ON members;
DROP POLICY IF EXISTS "Allow user registration" ON members;