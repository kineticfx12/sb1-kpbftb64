/*
  # Add Slot System to Membership Packages

  1. New Columns
    - `total_slots` (integer) - Total slot tersedia untuk paket
    - `remaining_slots` (integer) - Slot yang masih tersisa
    - `max_discount_slots` (integer) - Maksimum slot untuk discount
    - `current_discount_slots` (integer) - Slot discount yang sudah terpakai

  2. Features
    - Slot management untuk setiap paket
    - Discount slot limitation
    - Real-time slot tracking
*/

-- Add slot columns to membership_packages table
DO $$
BEGIN
  -- Add total_slots column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'membership_packages' AND column_name = 'total_slots'
  ) THEN
    ALTER TABLE membership_packages ADD COLUMN total_slots integer DEFAULT 100;
  END IF;

  -- Add remaining_slots column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'membership_packages' AND column_name = 'remaining_slots'
  ) THEN
    ALTER TABLE membership_packages ADD COLUMN remaining_slots integer DEFAULT 100;
  END IF;

  -- Add max_discount_slots column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'membership_packages' AND column_name = 'max_discount_slots'
  ) THEN
    ALTER TABLE membership_packages ADD COLUMN max_discount_slots integer DEFAULT 50;
  END IF;

  -- Add current_discount_slots column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'membership_packages' AND column_name = 'current_discount_slots'
  ) THEN
    ALTER TABLE membership_packages ADD COLUMN current_discount_slots integer DEFAULT 0;
  END IF;
END $$;

-- Update existing packages with slot data
UPDATE membership_packages SET
  total_slots = CASE 
    WHEN package_name = 'pro' THEN 100
    WHEN package_name = 'advance' THEN 50
    WHEN package_name = 'priority' THEN 20
    ELSE 100
  END,
  remaining_slots = CASE 
    WHEN package_name = 'pro' THEN 85
    WHEN package_name = 'advance' THEN 42
    WHEN package_name = 'priority' THEN 18
    ELSE 100
  END,
  max_discount_slots = CASE 
    WHEN package_name = 'pro' THEN 50
    WHEN package_name = 'advance' THEN 25
    WHEN package_name = 'priority' THEN 10
    ELSE 50
  END,
  current_discount_slots = CASE 
    WHEN package_name = 'pro' THEN 15
    WHEN package_name = 'advance' THEN 8
    WHEN package_name = 'priority' THEN 2
    ELSE 0
  END
WHERE package_name IN ('pro', 'advance', 'priority');