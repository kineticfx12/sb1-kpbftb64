/*
  # Add Missing Fields to journal_history Table
  
  ## Summary
  Menambahkan kolom yang hilang dari journal_history untuk mendukung display lengkap sesuai format MT5 XLSX.
  
  ## Changes
  
  ### Kolom Baru yang Ditambahkan:
  
  1. **position_id** (text)
     - ID posisi dari MT5 (contoh: "242149701")
     - Optional field
  
  2. **close_time** (text)
     - Waktu close trade (contoh: "04:39:36")
     - Optional field
  
  3. **close_price** (numeric)
     - Harga close trade
     - Optional field
  
  4. **commission** (numeric)
     - Komisi broker
     - Default: 0
  
  5. **swap** (numeric)
     - Swap/overnight fee
     - Default: 0
  
  ## Kolom Display yang Lengkap (sesuai MT5):
  Time | Position | Symbol | Type | Volume | Price | S/L | T/P | Time | Price | Commission | Swap | Profit
  
  ## Notes
  - Semua kolom baru adalah optional (nullable) kecuali commission dan swap
  - Commission dan swap default 0 karena tidak semua trade memiliki nilai ini
  - Backward compatible dengan data existing
*/

-- Add missing columns to journal_history
DO $$ 
BEGIN
  -- Add position_id column if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'journal_history' AND column_name = 'position_id'
  ) THEN
    ALTER TABLE journal_history ADD COLUMN position_id text;
    RAISE NOTICE 'Added position_id column';
  END IF;

  -- Add close_time column if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'journal_history' AND column_name = 'close_time'
  ) THEN
    ALTER TABLE journal_history ADD COLUMN close_time text;
    RAISE NOTICE 'Added close_time column';
  END IF;

  -- Add close_price column if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'journal_history' AND column_name = 'close_price'
  ) THEN
    ALTER TABLE journal_history ADD COLUMN close_price numeric;
    RAISE NOTICE 'Added close_price column';
  END IF;

  -- Add commission column if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'journal_history' AND column_name = 'commission'
  ) THEN
    ALTER TABLE journal_history ADD COLUMN commission numeric DEFAULT 0;
    RAISE NOTICE 'Added commission column';
  END IF;

  -- Add swap column if not exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'journal_history' AND column_name = 'swap'
  ) THEN
    ALTER TABLE journal_history ADD COLUMN swap numeric DEFAULT 0;
    RAISE NOTICE 'Added swap column';
  END IF;
END $$;

-- Create index for position_id if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE tablename = 'journal_history' AND indexname = 'idx_journal_history_position_id'
  ) THEN
    CREATE INDEX idx_journal_history_position_id ON journal_history(position_id);
    RAISE NOTICE 'Created index on position_id';
  END IF;
END $$;
