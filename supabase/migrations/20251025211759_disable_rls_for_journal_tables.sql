/*
  # Disable RLS for Journal Tables
  
  1. Changes
    - Disable RLS on journal_history table
    - Disable RLS on import_logs table
    - Drop all existing policies
  
  2. Security
    - Application handles authorization at the code level
    - No RLS restrictions on database level
*/

-- Drop all policies from journal_history
DROP POLICY IF EXISTS "Allow authenticated users to view their journal history" ON journal_history;
DROP POLICY IF EXISTS "Allow authenticated users to insert journal history" ON journal_history;
DROP POLICY IF EXISTS "Allow authenticated users to update their journal history" ON journal_history;
DROP POLICY IF EXISTS "Allow authenticated users to delete their journal history" ON journal_history;
DROP POLICY IF EXISTS "Users can view own journal history" ON journal_history;
DROP POLICY IF EXISTS "Users can insert own journal history" ON journal_history;
DROP POLICY IF EXISTS "Users can update own journal history" ON journal_history;
DROP POLICY IF EXISTS "Users can delete own journal history" ON journal_history;

-- Disable RLS on journal_history
ALTER TABLE journal_history DISABLE ROW LEVEL SECURITY;

-- Drop all policies from import_logs
DROP POLICY IF EXISTS "Allow authenticated users to view their import logs" ON import_logs;
DROP POLICY IF EXISTS "Allow authenticated users to insert import logs" ON import_logs;
DROP POLICY IF EXISTS "Allow authenticated users to update their import logs" ON import_logs;
DROP POLICY IF EXISTS "Users can view own import logs" ON import_logs;
DROP POLICY IF EXISTS "Users can insert own import logs" ON import_logs;
DROP POLICY IF EXISTS "Users can update own import logs" ON import_logs;

-- Disable RLS on import_logs
ALTER TABLE import_logs DISABLE ROW LEVEL SECURITY;
