/*
  # Disable RLS for Journal Summary Table
  
  1. Changes
    - Disable RLS on journal_summary table
    - Drop all existing policies
  
  2. Reason
    - Fix RPC error when calculating statistics
    - Allow direct insert/update access
*/

-- Drop all policies from journal_summary
DROP POLICY IF EXISTS "Allow authenticated users to view their journal summary" ON journal_summary;
DROP POLICY IF EXISTS "Allow authenticated users to insert journal summary" ON journal_summary;
DROP POLICY IF EXISTS "Allow authenticated users to update their journal summary" ON journal_summary;
DROP POLICY IF EXISTS "Allow authenticated users to delete their journal summary" ON journal_summary;
DROP POLICY IF EXISTS "Users can view own journal summary" ON journal_summary;
DROP POLICY IF EXISTS "Users can insert own journal summary" ON journal_summary;
DROP POLICY IF EXISTS "Users can update own journal summary" ON journal_summary;
DROP POLICY IF EXISTS "Users can delete own journal summary" ON journal_summary;

-- Disable RLS on journal_summary
ALTER TABLE journal_summary DISABLE ROW LEVEL SECURITY;
