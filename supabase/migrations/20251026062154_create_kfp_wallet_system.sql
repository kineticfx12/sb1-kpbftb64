/*
  # Create KFP Wallet System with Two Types
  
  1. Purpose
    - Separate KFP into two types: Trading KFP (from winning pips) and Task KFP (from tasks)
    - Add Wallet system to protect Task KFP from journal deletion
    - Trading KFP: Cannot be saved to wallet, deleted when journal is deleted
    - Task KFP: Can be transferred to wallet, protected from journal deletion
    
  2. Changes to kfp_summary table
    - Add `trading_kfp` (from winning pips, volatile)
    - Add `task_kfp` (from tasks, can be transferred to wallet)
    - Add `wallet_kfp` (protected KFP from tasks, permanent)
    - Keep `total_kfp_points` as sum of all three types
    
  3. New Tables
    - `kfp_wallet_transactions` - Track all wallet transfers
    
  4. Notes
    - total_kfp_points = trading_kfp + task_kfp + wallet_kfp
    - Only task_kfp can be transferred to wallet
    - When journal deleted: trading_kfp affected, wallet_kfp protected
    - For payouts/redeems: use total_kfp_points (all types combined)
*/

-- Add new columns to kfp_summary
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'kfp_summary' AND column_name = 'trading_kfp'
  ) THEN
    ALTER TABLE kfp_summary ADD COLUMN trading_kfp DECIMAL(10,2) DEFAULT 0;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'kfp_summary' AND column_name = 'task_kfp'
  ) THEN
    ALTER TABLE kfp_summary ADD COLUMN task_kfp DECIMAL(10,2) DEFAULT 0;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'kfp_summary' AND column_name = 'wallet_kfp'
  ) THEN
    ALTER TABLE kfp_summary ADD COLUMN wallet_kfp DECIMAL(10,2) DEFAULT 0;
  END IF;
END $$;

-- Create wallet transactions table
CREATE TABLE IF NOT EXISTS kfp_wallet_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL,
  transaction_type TEXT NOT NULL CHECK (transaction_type IN ('transfer_to_wallet', 'transfer_from_wallet', 'payout_deduction', 'redeem_deduction', 'refund')),
  description TEXT,
  before_task_kfp DECIMAL(10,2) NOT NULL,
  after_task_kfp DECIMAL(10,2) NOT NULL,
  before_wallet_kfp DECIMAL(10,2) NOT NULL,
  after_wallet_kfp DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_wallet_transactions_user_id ON kfp_wallet_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_wallet_transactions_created_at ON kfp_wallet_transactions(created_at DESC);

-- Migrate existing total_kfp_points to trading_kfp (assume all existing is from trading)
UPDATE kfp_summary 
SET 
  trading_kfp = total_kfp_points,
  task_kfp = 0,
  wallet_kfp = 0
WHERE trading_kfp = 0 AND task_kfp = 0 AND wallet_kfp = 0;

-- Function to transfer task KFP to wallet
CREATE OR REPLACE FUNCTION transfer_task_kfp_to_wallet(
  p_user_id UUID,
  p_amount DECIMAL
)
RETURNS JSON AS $$
DECLARE
  v_current_task_kfp DECIMAL;
  v_current_wallet_kfp DECIMAL;
  v_new_task_kfp DECIMAL;
  v_new_wallet_kfp DECIMAL;
  v_new_total DECIMAL;
BEGIN
  -- Get current values
  SELECT task_kfp, wallet_kfp
  INTO v_current_task_kfp, v_current_wallet_kfp
  FROM kfp_summary
  WHERE user_id = p_user_id
  FOR UPDATE;
  
  -- Check if user exists
  IF NOT FOUND THEN
    RETURN json_build_object('success', false, 'error', 'User not found');
  END IF;
  
  -- Validate amount
  IF p_amount <= 0 THEN
    RETURN json_build_object('success', false, 'error', 'Amount must be greater than 0');
  END IF;
  
  -- Check if sufficient task KFP
  IF v_current_task_kfp < p_amount THEN
    RETURN json_build_object('success', false, 'error', 'Insufficient task KFP balance');
  END IF;
  
  -- Calculate new values
  v_new_task_kfp := v_current_task_kfp - p_amount;
  v_new_wallet_kfp := v_current_wallet_kfp + p_amount;
  v_new_total := (SELECT trading_kfp FROM kfp_summary WHERE user_id = p_user_id) + v_new_task_kfp + v_new_wallet_kfp;
  
  -- Update kfp_summary
  UPDATE kfp_summary
  SET 
    task_kfp = v_new_task_kfp,
    wallet_kfp = v_new_wallet_kfp,
    total_kfp_points = v_new_total,
    updated_at = NOW()
  WHERE user_id = p_user_id;
  
  -- Record transaction
  INSERT INTO kfp_wallet_transactions (
    user_id,
    amount,
    transaction_type,
    description,
    before_task_kfp,
    after_task_kfp,
    before_wallet_kfp,
    after_wallet_kfp
  ) VALUES (
    p_user_id,
    p_amount,
    'transfer_to_wallet',
    'Transfer Task KFP to Wallet',
    v_current_task_kfp,
    v_new_task_kfp,
    v_current_wallet_kfp,
    v_new_wallet_kfp
  );
  
  RETURN json_build_object(
    'success', true,
    'new_task_kfp', v_new_task_kfp,
    'new_wallet_kfp', v_new_wallet_kfp,
    'new_total', v_new_total
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to update total KFP (maintain consistency)
CREATE OR REPLACE FUNCTION update_total_kfp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.total_kfp_points := NEW.trading_kfp + NEW.task_kfp + NEW.wallet_kfp;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-update total
DROP TRIGGER IF EXISTS trigger_update_total_kfp ON kfp_summary;
CREATE TRIGGER trigger_update_total_kfp
  BEFORE INSERT OR UPDATE OF trading_kfp, task_kfp, wallet_kfp ON kfp_summary
  FOR EACH ROW
  EXECUTE FUNCTION update_total_kfp();

-- Comment explaining the system
COMMENT ON COLUMN kfp_summary.trading_kfp IS 'KFP from winning pips - volatile, affected by journal deletion';
COMMENT ON COLUMN kfp_summary.task_kfp IS 'KFP from tasks - can be transferred to wallet';
COMMENT ON COLUMN kfp_summary.wallet_kfp IS 'Protected KFP in wallet - permanent, not affected by journal deletion';
COMMENT ON COLUMN kfp_summary.total_kfp_points IS 'Total KFP = trading_kfp + task_kfp + wallet_kfp';
