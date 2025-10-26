/*
  # Disable RLS for Fajar Modules

  1. Security Changes
    - Disable RLS on fajar_modules table
    - Remove existing RLS policies
    
  2. Notes
    - This allows unrestricted access to fajar_modules table
    - No authentication required for read/write operations
*/

-- Disable RLS on fajar_modules table
ALTER TABLE fajar_modules DISABLE ROW LEVEL SECURITY;

-- Drop existing RLS policies if they exist
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'fajar_modules' AND policyname = 'Public can read published fajar modules'
  ) THEN
    DROP POLICY "Public can read published fajar modules" ON fajar_modules;
  END IF;
END $$;