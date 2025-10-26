/*
  # Fix Import Logs RLS Policies

  1. Security
    - Enable RLS on import_logs table
    - Add policies for authenticated users to manage their own logs

  2. Purpose
    - Fix permission denied errors during import log creation
    - Allow users to view and manage their own import history
*/

-- Enable RLS
ALTER TABLE import_logs ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Users can view own import logs" ON import_logs;
DROP POLICY IF EXISTS "Users can insert own import logs" ON import_logs;
DROP POLICY IF EXISTS "Users can update own import logs" ON import_logs;
DROP POLICY IF EXISTS "Users can delete own import logs" ON import_logs;

-- Create policies for authenticated users
CREATE POLICY "Users can view own import logs"
  ON import_logs FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own import logs"
  ON import_logs FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own import logs"
  ON import_logs FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own import logs"
  ON import_logs FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);
