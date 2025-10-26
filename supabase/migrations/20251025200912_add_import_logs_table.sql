/*
  # Create Import Logs Table for MT5 History Tracking

  1. New Tables
    - `import_logs` - Track all MT5 file import activities
      - id (uuid, primary key)
      - user_id (uuid, references members)
      - filename (text)
      - total_trades (integer)
      - imported_trades (integer)
      - file_size (integer)
      - status (text - success/failed)
      - error_message (text)
      - created_at (timestamptz)

  2. Indexes
    - Performance indexes for user_id and status queries

  3. Notes
    - No RLS policies as specified for Dashboard V2 tables
*/

-- Create import_logs table
CREATE TABLE IF NOT EXISTS import_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES members(id) ON DELETE CASCADE,
  filename text NOT NULL,
  total_trades integer DEFAULT 0,
  imported_trades integer DEFAULT 0,
  file_size integer DEFAULT 0,
  status text DEFAULT 'pending',
  error_message text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_import_logs_user ON import_logs (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_import_logs_status ON import_logs (status);
