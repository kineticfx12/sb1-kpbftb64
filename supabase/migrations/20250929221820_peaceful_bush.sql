/*
  # Disable RLS for member_feedback table

  1. Security Changes
    - Disable RLS on `member_feedback` table
    - Drop all existing RLS policies
    - Allow direct access without row-level security

  2. Notes
    - This removes all RLS restrictions
    - Access control will be handled at application level
*/

-- Disable RLS on member_feedback table
ALTER TABLE member_feedback DISABLE ROW LEVEL SECURITY;

-- Drop all existing policies if they exist
DO $$
BEGIN
  -- Drop INSERT policy if exists
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'member_feedback' 
    AND policyname = 'Members can insert own feedback'
  ) THEN
    DROP POLICY "Members can insert own feedback" ON member_feedback;
  END IF;

  -- Drop SELECT policy if exists
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'member_feedback' 
    AND policyname = 'Members can read own feedback'
  ) THEN
    DROP POLICY "Members can read own feedback" ON member_feedback;
  END IF;
END $$;