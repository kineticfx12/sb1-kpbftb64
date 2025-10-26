/*
  # Add import_log_id to mt5_positions

  1. Changes
    - Add `import_log_id` column to `mt5_positions` table
    - This allows tracking which import batch each position belongs to
    - Enables per-file deletion

  2. Notes
    - Column is nullable for backward compatibility
    - Existing data will have NULL import_log_id
    - New imports will populate this field
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'mt5_positions' AND column_name = 'import_log_id'
  ) THEN
    ALTER TABLE mt5_positions ADD COLUMN import_log_id uuid REFERENCES import_logs(id) ON DELETE CASCADE;
    CREATE INDEX IF NOT EXISTS idx_mt5_positions_import_log_id ON mt5_positions(import_log_id);
  END IF;
END $$;
