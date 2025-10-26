/*
  # Remove KF Circle Logic and RLS from Membership System

  1. Changes
    - Remove is_kf_circle column from members table
    - Disable RLS on membership_packages table
    - Drop all RLS policies
    - Update membership packages to remove KF Circle logic
    - Simplify discount system to be text-only

  2. Security
    - No RLS policies (as requested)
    - Direct database access for all operations
*/

-- Remove is_kf_circle column from members table
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'members' AND column_name = 'is_kf_circle'
  ) THEN
    ALTER TABLE members DROP COLUMN is_kf_circle;
  END IF;
END $$;

-- Disable RLS on membership_packages table
ALTER TABLE membership_packages DISABLE ROW LEVEL SECURITY;

-- Drop all existing policies on membership_packages
DO $$
DECLARE
    policy_record RECORD;
BEGIN
    FOR policy_record IN 
        SELECT policyname 
        FROM pg_policies 
        WHERE tablename = 'membership_packages'
    LOOP
        EXECUTE 'DROP POLICY IF EXISTS ' || quote_ident(policy_record.policyname) || ' ON membership_packages';
    END LOOP;
END $$;

-- Update existing packages to remove KF Circle logic and set proper values
UPDATE membership_packages SET
  discount_percentage = 0,
  discount_amount = 0,
  final_price = base_price,
  description = CASE 
    WHEN package_name = 'pro' THEN 'Paket Pro Member dengan akses premium'
    WHEN package_name = 'advance' THEN 'Paket Advance Member dengan fitur lengkap'
    WHEN package_name = 'priority' THEN 'Paket Priority Member dengan akses unlimited'
    ELSE description
  END,
  benefits = CASE 
    WHEN package_name = 'pro' THEN '["Akses penuh Resource (tanpa lock)", "Statistik & Calendar PnL Premium", "Modul video mingguan", "Support prioritas", "Analisis trading mendalam"]'::jsonb
    WHEN package_name = 'advance' THEN '["Semua benefit Pro", "Reason & Emotion Analysis Pro", "Insight harian prioritas", "Copy trading signals", "Weekly 1-on-1 consultation", "Advanced risk management tools"]'::jsonb
    WHEN package_name = 'priority' THEN '["Semua benefit Advance", "1-on-1 review journal", "Early access fitur", "Personal trading mentor", "Unlimited trading accounts", "VIP community access", "Custom trading strategies"]'::jsonb
    ELSE benefits
  END
WHERE package_name IN ('pro', 'advance', 'priority');

-- Insert default packages if table is empty
INSERT INTO membership_packages (
  package_name, 
  display_name, 
  base_price, 
  discount_percentage, 
  discount_amount, 
  final_price, 
  description, 
  benefits, 
  is_active
) 
SELECT 
  'pro',
  'Pro Member',
  50000,
  0,
  0,
  50000,
  'Paket Pro Member dengan akses premium',
  '["Akses penuh Resource (tanpa lock)", "Statistik & Calendar PnL Premium", "Modul video mingguan", "Support prioritas", "Analisis trading mendalam"]'::jsonb,
  true
WHERE NOT EXISTS (SELECT 1 FROM membership_packages WHERE package_name = 'pro');

INSERT INTO membership_packages (
  package_name, 
  display_name, 
  base_price, 
  discount_percentage, 
  discount_amount, 
  final_price, 
  description, 
  benefits, 
  is_active
) 
SELECT 
  'advance',
  'Advance Member',
  75000,
  0,
  0,
  75000,
  'Paket Advance Member dengan fitur lengkap',
  '["Semua benefit Pro", "Reason & Emotion Analysis Pro", "Insight harian prioritas", "Copy trading signals", "Weekly 1-on-1 consultation", "Advanced risk management tools"]'::jsonb,
  true
WHERE NOT EXISTS (SELECT 1 FROM membership_packages WHERE package_name = 'advance');

INSERT INTO membership_packages (
  package_name, 
  display_name, 
  base_price, 
  discount_percentage, 
  discount_amount, 
  final_price, 
  description, 
  benefits, 
  is_active
) 
SELECT 
  'priority',
  'Priority Member',
  0,
  0,
  0,
  0,
  'Paket Priority Member dengan akses unlimited',
  '["Semua benefit Advance", "1-on-1 review journal", "Early access fitur", "Personal trading mentor", "Unlimited trading accounts", "VIP community access", "Custom trading strategies"]'::jsonb,
  true
WHERE NOT EXISTS (SELECT 1 FROM membership_packages WHERE package_name = 'priority');