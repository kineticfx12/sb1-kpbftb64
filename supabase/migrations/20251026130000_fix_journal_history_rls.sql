/*
  # Fix Journal History RLS Policies

  1. Security
    - Enable RLS on journal_history table
    - Add policies for authenticated users to manage their own data

  2. Purpose
    - Fix permission denied errors during MT5 import
    - Allow users to insert, update, delete their own journal entries
*/

-- Enable RLS
ALTER TABLE journal_history ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Users can view own journal history" ON journal_history;
DROP POLICY IF EXISTS "Users can insert own journal history" ON journal_history;
DROP POLICY IF EXISTS "Users can update own journal history" ON journal_history;
DROP POLICY IF EXISTS "Users can delete own journal history" ON journal_history;

-- Create policies for authenticated users
CREATE POLICY "Users can view own journal history"
  ON journal_history FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own journal history"
  ON journal_history FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own journal history"
  ON journal_history FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own journal history"
  ON journal_history FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);
