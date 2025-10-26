/*
  # Create journal entries table

  1. New Tables
    - `journal_entries`
      - `id` (uuid, primary key)
      - `user_email` (text, foreign key reference)
      - `date` (date)
      - `pair_currency` (text)
      - `lot_size` (decimal)
      - `balance` (decimal)
      - `entry` (text - Buy/Sell)
      - `pnl_pips` (decimal)
      - `pnl_dollar` (decimal)
      - `current_balance` (decimal)
      - `link` (text, optional)
      - `method` (text)
      - `strategy` (text)
      - `reason` (text)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - No RLS policies (as requested)
    - Direct database access for all operations
*/

CREATE TABLE IF NOT EXISTS journal_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_email text NOT NULL,
  date date NOT NULL,
  pair_currency text NOT NULL,
  lot_size decimal(10,2) NOT NULL,
  balance decimal(15,2) NOT NULL,
  entry text NOT NULL CHECK (entry IN ('Buy', 'Sell')),
  pnl_pips decimal(10,1) NOT NULL,
  pnl_dollar decimal(15,2) NOT NULL,
  current_balance decimal(15,2) NOT NULL,
  link text,
  method text NOT NULL,
  strategy text NOT NULL CHECK (strategy IN ('Gambling', 'Scalping', 'Swing', 'Intraday')),
  reason text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create index for faster queries by user
CREATE INDEX IF NOT EXISTS idx_journal_entries_user_email ON journal_entries(user_email);
CREATE INDEX IF NOT EXISTS idx_journal_entries_date ON journal_entries(date DESC);

-- Create trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_journal_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_journal_entries_updated_at 
    BEFORE UPDATE ON journal_entries 
    FOR EACH ROW 
    EXECUTE FUNCTION update_journal_updated_at_column();