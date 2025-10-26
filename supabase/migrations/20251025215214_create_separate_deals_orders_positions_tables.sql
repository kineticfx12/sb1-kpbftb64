/*
  # Create Separate Tables for MT5 Deals, Orders, and Positions
  
  ## Summary
  Memisahkan data MT5 menjadi 3 tabel berbeda sesuai dengan sheet di file XLSX:
  - Deals: Semua transaksi termasuk balance adjustment, deposit, withdrawal
  - Orders: Order yang telah filled
  - Positions: Closed positions (DIPAKAI UNTUK STATISTICS & PROFIT CALCULATION)
  
  ## New Tables
  
  ### 1. mt5_deals
  Menyimpan semua deals dari MT5 termasuk balance operations
  
  ### 2. mt5_orders  
  Menyimpan semua orders yang telah filled
  
  ### 3. mt5_positions
  Menyimpan closed positions - INI YANG DIPAKAI UNTUK STATISTICS!
  
  ## Changes from journal_history
  - journal_history akan deprecated, diganti dengan mt5_positions
  - Statistics dan grafik HANYA menggunakan data dari mt5_positions
  - mt5_deals dan mt5_orders untuk reference saja
  
  ## Notes
  - Semua tabel NO RLS (seperti journal_history)
  - Filter by user_id untuk data isolation
  - Backward compatible: journal_history tetap ada
*/

-- ============================================
-- 1. MT5 DEALS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS mt5_deals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES members(id) ON DELETE CASCADE,
  
  -- Deal Info
  time timestamptz NOT NULL,
  deal_id text,
  symbol text,
  type text,                    -- balance, sell, buy, etc
  direction text,               -- in, out
  volume numeric,
  price numeric,
  order_id text,
  commission numeric DEFAULT 0,
  fee numeric DEFAULT 0,
  swap numeric DEFAULT 0,
  profit numeric DEFAULT 0,
  balance numeric DEFAULT 0,
  comment text,
  
  -- Meta
  created_at timestamptz DEFAULT now()
);

-- Indexes for mt5_deals
CREATE INDEX IF NOT EXISTS idx_mt5_deals_user_id ON mt5_deals(user_id);
CREATE INDEX IF NOT EXISTS idx_mt5_deals_time ON mt5_deals(time DESC);
CREATE INDEX IF NOT EXISTS idx_mt5_deals_type ON mt5_deals(type);
CREATE INDEX IF NOT EXISTS idx_mt5_deals_deal_id ON mt5_deals(deal_id);

-- ============================================
-- 2. MT5 ORDERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS mt5_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES members(id) ON DELETE CASCADE,
  
  -- Order Info
  open_time timestamptz NOT NULL,
  order_id text NOT NULL,
  symbol text NOT NULL,
  type text NOT NULL,           -- sell, buy
  volume text,                  -- "0.1 / 0.1" format
  price text,                   -- "market" or numeric
  sl numeric,
  tp numeric,
  time timestamptz,
  state text,                   -- filled, cancelled, etc
  comment text,
  
  -- Meta
  created_at timestamptz DEFAULT now()
);

-- Indexes for mt5_orders
CREATE INDEX IF NOT EXISTS idx_mt5_orders_user_id ON mt5_orders(user_id);
CREATE INDEX IF NOT EXISTS idx_mt5_orders_open_time ON mt5_orders(open_time DESC);
CREATE INDEX IF NOT EXISTS idx_mt5_orders_order_id ON mt5_orders(order_id);
CREATE INDEX IF NOT EXISTS idx_mt5_orders_symbol ON mt5_orders(symbol);

-- ============================================
-- 3. MT5 POSITIONS TABLE (MAIN TABLE FOR STATISTICS!)
-- ============================================
CREATE TABLE IF NOT EXISTS mt5_positions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES members(id) ON DELETE CASCADE,
  
  -- Position Info
  position_id text NOT NULL,
  symbol text NOT NULL,
  type text NOT NULL,           -- Buy, Sell
  
  -- Timing
  open_time timestamptz NOT NULL,
  close_time timestamptz,
  
  -- Pricing
  volume numeric NOT NULL,
  open_price numeric,
  close_price numeric,
  sl numeric,
  tp numeric,
  
  -- Results (INI YANG DIPAKAI UNTUK STATISTICS!)
  profit numeric NOT NULL DEFAULT 0,
  pips numeric DEFAULT 0,
  
  -- Fees
  commission numeric DEFAULT 0,
  swap numeric DEFAULT 0,
  
  -- Additional
  comment text,
  
  -- Meta
  created_at timestamptz DEFAULT now()
);

-- Indexes for mt5_positions
CREATE INDEX IF NOT EXISTS idx_mt5_positions_user_id ON mt5_positions(user_id);
CREATE INDEX IF NOT EXISTS idx_mt5_positions_open_time ON mt5_positions(open_time DESC);
CREATE INDEX IF NOT EXISTS idx_mt5_positions_position_id ON mt5_positions(position_id);
CREATE INDEX IF NOT EXISTS idx_mt5_positions_symbol ON mt5_positions(symbol);
CREATE INDEX IF NOT EXISTS idx_mt5_positions_profit ON mt5_positions(profit);

COMMENT ON TABLE mt5_deals IS 'MT5 Deals - All transactions including balance operations';
COMMENT ON TABLE mt5_orders IS 'MT5 Orders - Filled orders';
COMMENT ON TABLE mt5_positions IS 'MT5 Positions - Closed positions (USED FOR STATISTICS AND PROFIT CALCULATION)';
