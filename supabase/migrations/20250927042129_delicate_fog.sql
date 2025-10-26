/*
  # Disable RLS for trading_accounts table

  1. Changes
    - Disable Row Level Security on trading_accounts table
    - Remove all existing policies
    - Allow direct access to trading_accounts table

  2. Security
    - Application-level security will handle access control
    - No RLS policies needed
*/

-- Disable RLS on trading_accounts table
ALTER TABLE trading_accounts DISABLE ROW LEVEL SECURITY;

-- Drop all existing policies if any
DROP POLICY IF EXISTS "Members can read own trading accounts" ON trading_accounts;
DROP POLICY IF EXISTS "Members can create own trading accounts" ON trading_accounts;
DROP POLICY IF EXISTS "Members can update own trading accounts" ON trading_accounts;
DROP POLICY IF EXISTS "Members can delete own trading accounts" ON trading_accounts;