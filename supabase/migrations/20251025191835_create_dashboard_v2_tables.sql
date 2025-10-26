/*
  # Create Dashboard V2 Tables for Kinetic Family Journal

  1. New Tables
    - `journal_history` - Trading history entries from MT5 or manual entry
      - id (uuid, primary key)
      - user_id (uuid, references members)
      - date (date)
      - time (text)
      - symbol (text)
      - type (text - Buy/Sell)
      - lot_size (numeric)
      - entry_price (numeric)
      - sl (numeric)
      - tp (numeric)
      - profit (numeric)
      - pips (numeric)
      - balance (numeric)
      - rr (numeric - risk reward)
      - note (text)
      - created_at (timestamptz)
      
    - `affiliate_data` - Referral and commission data
      - id (uuid, primary key)
      - user_id (uuid, references members)
      - referral_code (text, unique)
      - total_referrals (integer)
      - total_commission (numeric)
      - created_at (timestamptz)
      
    - `affiliate_payouts` - Payout history
      - id (uuid, primary key)
      - affiliate_id (uuid, references affiliate_data)
      - amount (numeric)
      - status (text - Paid/Pending)
      - payout_date (date)
      - created_at (timestamptz)
      
    - `playbooks` - Trading playbooks/notes
      - id (uuid, primary key)
      - user_id (uuid, references members)
      - title (text)
      - description (text)
      - image_url (text)
      - created_at (timestamptz)
      - updated_at (timestamptz)
      
    - `kfp_points` - Kinetic Family Points tracking
      - id (uuid, primary key)
      - user_id (uuid, references members)
      - total_points (numeric)
      - total_pips (numeric)
      - updated_at (timestamptz)
      
    - `kfp_withdrawals` - KFP withdrawal requests
      - id (uuid, primary key)
      - user_id (uuid, references members)
      - account_id (text)
      - account_type (text)
      - email (text)
      - points_used (numeric)
      - note (text)
      - status (text - Pending/Approved/Rejected)
      - created_at (timestamptz)
      
    - `support_tickets` - Support messages
      - id (uuid, primary key)
      - user_id (uuid, references members)
      - name (text)
      - email (text)
      - message (text)
      - destination (text - Email/Telegram)
      - status (text - Open/Closed)
      - created_at (timestamptz)

  2. Security
    - NO RLS policies as specified
    - All tables accessible via session token

  3. Indexes
    - Performance indexes for common queries
*/

-- Create journal_history table
CREATE TABLE IF NOT EXISTS journal_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES members(id) ON DELETE CASCADE,
  date date NOT NULL,
  time text,
  symbol text NOT NULL,
  type text NOT NULL,
  lot_size numeric NOT NULL DEFAULT 0.01,
  entry_price numeric,
  sl numeric,
  tp numeric,
  profit numeric NOT NULL DEFAULT 0,
  pips numeric NOT NULL DEFAULT 0,
  balance numeric NOT NULL DEFAULT 0,
  rr numeric,
  note text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_journal_history_user_date ON journal_history (user_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_journal_history_symbol ON journal_history (symbol);

-- Create affiliate_data table
CREATE TABLE IF NOT EXISTS affiliate_data (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES members(id) ON DELETE CASCADE UNIQUE,
  referral_code text UNIQUE NOT NULL,
  total_referrals integer DEFAULT 0,
  total_commission numeric DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_affiliate_data_user ON affiliate_data (user_id);
CREATE INDEX IF NOT EXISTS idx_affiliate_data_code ON affiliate_data (referral_code);

-- Create affiliate_payouts table
CREATE TABLE IF NOT EXISTS affiliate_payouts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_id uuid REFERENCES affiliate_data(id) ON DELETE CASCADE,
  amount numeric NOT NULL,
  status text DEFAULT 'Pending',
  payout_date date,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_affiliate_payouts_affiliate ON affiliate_payouts (affiliate_id);

-- Create playbooks table
CREATE TABLE IF NOT EXISTS playbooks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES members(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  image_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_playbooks_user ON playbooks (user_id);

-- Create kfp_points table
CREATE TABLE IF NOT EXISTS kfp_points (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES members(id) ON DELETE CASCADE UNIQUE,
  total_points numeric DEFAULT 0,
  total_pips numeric DEFAULT 0,
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_kfp_points_user ON kfp_points (user_id);

-- Create kfp_withdrawals table
CREATE TABLE IF NOT EXISTS kfp_withdrawals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES members(id) ON DELETE CASCADE,
  account_id text NOT NULL,
  account_type text NOT NULL,
  email text NOT NULL,
  points_used numeric NOT NULL,
  note text,
  status text DEFAULT 'Pending',
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_kfp_withdrawals_user ON kfp_withdrawals (user_id);

-- Create support_tickets table
CREATE TABLE IF NOT EXISTS support_tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES members(id) ON DELETE CASCADE,
  name text NOT NULL,
  email text NOT NULL,
  message text NOT NULL,
  destination text NOT NULL,
  status text DEFAULT 'Open',
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_support_tickets_user ON support_tickets (user_id);
CREATE INDEX IF NOT EXISTS idx_support_tickets_status ON support_tickets (status);