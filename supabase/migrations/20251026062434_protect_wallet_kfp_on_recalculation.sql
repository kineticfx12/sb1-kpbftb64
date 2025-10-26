/*
  # Protect Wallet KFP During Recalculation
  
  1. Purpose
    - Ensure wallet_kfp is NEVER affected by journal recalculations
    - Only trading_kfp should change when journals are added/deleted
    - task_kfp remains separate and manual
    
  2. Update recalculate_kfp_for_user function
    - Preserve wallet_kfp during recalculation
    - Only recalculate trading_kfp from journal_history
    - Keep task_kfp unchanged
    
  3. Important
    - When journal deleted: trading_kfp recalculated (may decrease)
    - wallet_kfp: PROTECTED, never changes from journal operations
    - task_kfp: PROTECTED, only changes via manual operations or task completions
*/

-- Update the recalculate function to protect wallet and task KFP
CREATE OR REPLACE FUNCTION recalculate_kfp_for_user(p_user_id UUID)
RETURNS VOID AS $$
DECLARE
  v_existing_task_kfp DECIMAL;
  v_existing_wallet_kfp DECIMAL;
  v_calculated_trading_kfp DECIMAL;
  v_new_total DECIMAL;
BEGIN
  -- Get existing task_kfp and wallet_kfp (these should be preserved)
  SELECT 
    COALESCE(task_kfp, 0),
    COALESCE(wallet_kfp, 0)
  INTO 
    v_existing_task_kfp,
    v_existing_wallet_kfp
  FROM kfp_summary
  WHERE user_id = p_user_id;
  
  -- If no record exists, set to 0
  IF NOT FOUND THEN
    v_existing_task_kfp := 0;
    v_existing_wallet_kfp := 0;
  END IF;
  
  -- Calculate trading_kfp ONLY from journal_history (winning pips)
  SELECT COALESCE(SUM(winning_pips), 0)
  INTO v_calculated_trading_kfp
  FROM journal_history
  WHERE user_id = p_user_id;
  
  -- Calculate new total
  v_new_total := v_calculated_trading_kfp + v_existing_task_kfp + v_existing_wallet_kfp;
  
  -- Update or insert kfp_summary
  INSERT INTO kfp_summary (
    user_id,
    total_trades,
    winning_trades,
    losing_trades,
    total_winning_pips,
    total_losing_pips,
    net_pips,
    total_kfp_points,
    trading_kfp,
    task_kfp,
    wallet_kfp,
    total_profit,
    total_loss,
    net_profit,
    created_at,
    updated_at
  )
  SELECT
    p_user_id,
    COUNT(*),
    SUM(CASE WHEN pnl > 0 THEN 1 ELSE 0 END),
    SUM(CASE WHEN pnl < 0 THEN 1 ELSE 0 END),
    SUM(CASE WHEN pnl > 0 THEN winning_pips ELSE 0 END),
    SUM(CASE WHEN pnl < 0 THEN ABS(pips) ELSE 0 END),
    SUM(pips),
    v_new_total,
    v_calculated_trading_kfp,
    v_existing_task_kfp,  -- PRESERVED
    v_existing_wallet_kfp, -- PRESERVED
    SUM(CASE WHEN pnl > 0 THEN pnl ELSE 0 END),
    SUM(CASE WHEN pnl < 0 THEN ABS(pnl) ELSE 0 END),
    SUM(pnl),
    NOW(),
    NOW()
  FROM journal_history
  WHERE user_id = p_user_id
  ON CONFLICT (user_id) DO UPDATE SET
    total_trades = EXCLUDED.total_trades,
    winning_trades = EXCLUDED.winning_trades,
    losing_trades = EXCLUDED.losing_trades,
    total_winning_pips = EXCLUDED.total_winning_pips,
    total_losing_pips = EXCLUDED.total_losing_pips,
    net_pips = EXCLUDED.net_pips,
    total_kfp_points = EXCLUDED.total_kfp_points,
    trading_kfp = EXCLUDED.trading_kfp,
    task_kfp = EXCLUDED.task_kfp,      -- Keep existing
    wallet_kfp = EXCLUDED.wallet_kfp,  -- Keep existing
    total_profit = EXCLUDED.total_profit,
    total_loss = EXCLUDED.total_loss,
    net_profit = EXCLUDED.net_profit,
    updated_at = NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Add comment explaining protection
COMMENT ON FUNCTION recalculate_kfp_for_user IS 'Recalculates trading_kfp from journal_history. Protects task_kfp and wallet_kfp from changes.';
