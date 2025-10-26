/*
  # Create Trading Accounts System

  1. New Tables
    - `trading_accounts`
      - `id` (uuid, primary key)
      - `member_id` (uuid, foreign key to members)
      - `account_name` (text)
      - `broker` (text)
      - `account_identifier` (text)
      - `initial_balance` (numeric)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Modifications
    - Modify `journal_entries` to use `trading_account_id` instead of `user_email`

  3. Security
    - Enable RLS on `trading_accounts` table
    - Add policies for CRUD operations
    - Update `journal_entries` policies
*/

-- Create trading_accounts table
CREATE TABLE IF NOT EXISTS trading_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  account_name text NOT NULL,
  broker text NOT NULL,
  account_identifier text NOT NULL,
  initial_balance numeric(15,2) DEFAULT 0.00 NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Add trigger for updated_at
CREATE TRIGGER update_trading_accounts_updated_at
  BEFORE UPDATE ON trading_accounts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Enable RLS
ALTER TABLE trading_accounts ENABLE ROW LEVEL SECURITY;

-- Add RLS policies for trading_accounts
CREATE POLICY "Members can read own trading accounts"
  ON trading_accounts
  FOR SELECT
  TO authenticated
  USING (member_id IN (SELECT id FROM members WHERE email = auth.jwt() ->> 'email'));

CREATE POLICY "Members can create own trading accounts"
  ON trading_accounts
  FOR INSERT
  TO authenticated
  WITH CHECK (member_id IN (SELECT id FROM members WHERE email = auth.jwt() ->> 'email'));

CREATE POLICY "Members can update own trading accounts"
  ON trading_accounts
  FOR UPDATE
  TO authenticated
  USING (member_id IN (SELECT id FROM members WHERE email = auth.jwt() ->> 'email'));

CREATE POLICY "Members can delete own trading accounts"
  ON trading_accounts
  FOR DELETE
  TO authenticated
  USING (member_id IN (SELECT id FROM members WHERE email = auth.jwt() ->> 'email'));

-- Add trading_account_id column to journal_entries
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'journal_entries' AND column_name = 'trading_account_id'
  ) THEN
    ALTER TABLE journal_entries ADD COLUMN trading_account_id uuid;
  END IF;
END $$;

-- Add foreign key constraint
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'journal_entries_trading_account_id_fkey'
  ) THEN
    ALTER TABLE journal_entries
    ADD CONSTRAINT journal_entries_trading_account_id_fkey
    FOREIGN KEY (trading_account_id) REFERENCES trading_accounts(id) ON DELETE CASCADE;
  END IF;
END $$;

-- Update journal_entries RLS policies
DROP POLICY IF EXISTS "Users can read own data" ON journal_entries;
DROP POLICY IF EXISTS "Users can insert own data" ON journal_entries;
DROP POLICY IF EXISTS "Users can update own data" ON journal_entries;
DROP POLICY IF EXISTS "Users can delete own data" ON journal_entries;

CREATE POLICY "Members can read journal entries for own trading accounts"
  ON journal_entries
  FOR SELECT
  TO authenticated
  USING (
    trading_account_id IN (
      SELECT ta.id FROM trading_accounts ta
      JOIN members m ON ta.member_id = m.id
      WHERE m.email = auth.jwt() ->> 'email'
    )
  );

CREATE POLICY "Members can insert journal entries for own trading accounts"
  ON journal_entries
  FOR INSERT
  TO authenticated
  WITH CHECK (
    trading_account_id IN (
      SELECT ta.id FROM trading_accounts ta
      JOIN members m ON ta.member_id = m.id
      WHERE m.email = auth.jwt() ->> 'email'
    )
  );

CREATE POLICY "Members can update journal entries for own trading accounts"
  ON journal_entries
  FOR UPDATE
  TO authenticated
  USING (
    trading_account_id IN (
      SELECT ta.id FROM trading_accounts ta
      JOIN members m ON ta.member_id = m.id
      WHERE m.email = auth.jwt() ->> 'email'
    )
  );

CREATE POLICY "Members can delete journal entries for own trading accounts"
  ON journal_entries
  FOR DELETE
  TO authenticated
  USING (
    trading_account_id IN (
      SELECT ta.id FROM trading_accounts ta
      JOIN members m ON ta.member_id = m.id
      WHERE m.email = auth.jwt() ->> 'email'
    )
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_trading_accounts_member_id ON trading_accounts(member_id);
CREATE INDEX IF NOT EXISTS idx_journal_entries_trading_account_id ON journal_entries(trading_account_id);