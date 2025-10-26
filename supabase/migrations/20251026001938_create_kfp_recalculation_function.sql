/*
  # Create Function to Recalculate KFP from Total Pips
  
  1. Purpose
    - Recalculate KFP for a specific user from their TOTAL winning pips
    - Formula: FLOOR(SUM(winning_pips) / 10)
    - Store result in kfp_summary table
  
  2. Correct Calculation
    - Sum all winning pips first
    - Then divide by 10 and floor
    - This preserves fractional pips across trades
  
  3. Example
    - Trade 1: 9.5 pips
    - Trade 2: 9.8 pips
    - Trade 3: 8570.14 pips
    - Total: 8589.44 pips
    - KFP: FLOOR(8589.44 / 10) = 858 ✓ (not 9+9+857 = 875 or 0+0+857 = 857)
*/

-- Function to recalculate KFP for a specific user
CREATE OR REPLACE FUNCTION recalculate_user_kfp(p_user_id uuid)
RETURNS void AS $$
DECLARE
  v_total_trades bigint;
  v_winning_trades bigint;
  v_losing_trades bigint;
  v_total_winning_pips numeric;
  v_total_losing_pips numeric;
  v_net_pips numeric;
  v_total_kfp_points bigint;
  v_total_profit numeric;
  v_total_loss numeric;
  v_net_profit numeric;
BEGIN
  -- Calculate statistics from mt5_positions
  SELECT 
    COUNT(*),
    COUNT(CASE WHEN profit > 0 THEN 1 END),
    COUNT(CASE WHEN profit <= 0 THEN 1 END),
    COALESCE(SUM(CASE WHEN profit > 0 THEN ABS(pips) ELSE 0 END), 0),
    COALESCE(ABS(SUM(CASE WHEN profit <= 0 THEN pips ELSE 0 END)), 0),
    COALESCE(SUM(pips), 0),
    COALESCE(SUM(CASE WHEN profit > 0 THEN profit ELSE 0 END), 0),
    COALESCE(ABS(SUM(CASE WHEN profit <= 0 THEN profit ELSE 0 END)), 0),
    COALESCE(SUM(profit), 0)
  INTO
    v_total_trades,
    v_winning_trades,
    v_losing_trades,
    v_total_winning_pips,
    v_total_losing_pips,
    v_net_pips,
    v_total_profit,
    v_total_loss,
    v_net_profit
  FROM mt5_positions
  WHERE user_id = p_user_id;
  
  -- Calculate KFP from TOTAL winning pips (CORRECT METHOD)
  v_total_kfp_points := FLOOR(v_total_winning_pips / 10);
  
  -- Insert or update kfp_summary
  INSERT INTO kfp_summary (
    user_id,
    total_trades,
    winning_trades,
    losing_trades,
    total_winning_pips,
    total_losing_pips,
    net_pips,
    total_kfp_points,
    total_profit,
    total_loss,
    net_profit,
    last_calculated_at
  ) VALUES (
    p_user_id,
    v_total_trades,
    v_winning_trades,
    v_losing_trades,
    v_total_winning_pips,
    v_total_losing_pips,
    v_net_pips,
    v_total_kfp_points,
    v_total_profit,
    v_total_loss,
    v_net_profit,
    NOW()
  )
  ON CONFLICT (user_id) 
  DO UPDATE SET
    total_trades = EXCLUDED.total_trades,
    winning_trades = EXCLUDED.winning_trades,
    losing_trades = EXCLUDED.losing_trades,
    total_winning_pips = EXCLUDED.total_winning_pips,
    total_losing_pips = EXCLUDED.total_losing_pips,
    net_pips = EXCLUDED.net_pips,
    total_kfp_points = EXCLUDED.total_kfp_points,
    total_profit = EXCLUDED.total_profit,
    total_loss = EXCLUDED.total_loss,
    net_profit = EXCLUDED.net_profit,
    last_calculated_at = NOW();
    
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to recalculate KFP for ALL users
CREATE OR REPLACE FUNCTION recalculate_all_kfp()
RETURNS void AS $$
DECLARE
  v_user_record RECORD;
BEGIN
  -- Loop through all users who have trades
  FOR v_user_record IN 
    SELECT DISTINCT user_id FROM mt5_positions
  LOOP
    PERFORM recalculate_user_kfp(v_user_record.user_id);
  END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger function to auto-recalculate when mt5_positions changes
CREATE OR REPLACE FUNCTION trigger_recalculate_kfp()
RETURNS TRIGGER AS $$
BEGIN
  -- Recalculate for the affected user
  IF TG_OP = 'DELETE' THEN
    PERFORM recalculate_user_kfp(OLD.user_id);
  ELSE
    PERFORM recalculate_user_kfp(NEW.user_id);
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger on mt5_positions
DROP TRIGGER IF EXISTS trigger_auto_recalculate_kfp ON mt5_positions;

CREATE TRIGGER trigger_auto_recalculate_kfp
  AFTER INSERT OR UPDATE OR DELETE
  ON mt5_positions
  FOR EACH ROW
  EXECUTE FUNCTION trigger_recalculate_kfp();

-- Comments
COMMENT ON FUNCTION recalculate_user_kfp(uuid) IS 
  'Recalculates KFP for a user from TOTAL winning pips. Formula: FLOOR(SUM(winning_pips) / 10)';

COMMENT ON FUNCTION recalculate_all_kfp() IS 
  'Recalculates KFP for ALL users. Run after data migration or fixes.';

COMMENT ON FUNCTION trigger_recalculate_kfp() IS 
  'Auto-recalculates KFP when mt5_positions data changes';
