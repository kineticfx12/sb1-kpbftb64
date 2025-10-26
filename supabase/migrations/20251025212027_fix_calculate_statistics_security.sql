/*
  # Fix Calculate Statistics Function Security
  
  1. Changes
    - Add SECURITY DEFINER to bypass RLS
    - Function runs with creator's privileges
  
  2. Purpose
    - Allow function to work even if RLS was enabled
    - Fix "new row violates row-level security policy" error
*/

CREATE OR REPLACE FUNCTION calculate_journal_statistics(p_user_id uuid)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER  -- Run with creator's privileges, bypassing RLS
AS $$
DECLARE
  v_result json;
  v_total_profit numeric := 0;
  v_total_loss numeric := 0;
  v_net_profit numeric := 0;
  v_profit_factor numeric := 0;
  v_win_rate numeric := 0;
  v_total_trades bigint := 0;
  v_win_trades bigint := 0;
  v_loss_trades bigint := 0;
  v_long_trades bigint := 0;
  v_short_trades bigint := 0;
  v_long_trades_won bigint := 0;
  v_short_trades_won bigint := 0;
  v_largest_profit numeric := 0;
  v_largest_loss numeric := 0;
  v_average_profit numeric := 0;
  v_average_loss numeric := 0;
  v_expected_payoff numeric := 0;
  v_max_balance numeric := 0;
  v_min_balance numeric := 0;
  v_drawdown_absolute numeric := 0;
  v_drawdown_relative numeric := 0;
BEGIN
  -- Get basic aggregations
  SELECT
    COUNT(*) as total,
    COUNT(*) FILTER (WHERE profit > 0) as wins,
    COUNT(*) FILTER (WHERE profit < 0) as losses,
    COUNT(*) FILTER (WHERE type = 'Buy') as longs,
    COUNT(*) FILTER (WHERE type = 'Sell') as shorts,
    COUNT(*) FILTER (WHERE type = 'Buy' AND profit > 0) as long_wins,
    COUNT(*) FILTER (WHERE type = 'Sell' AND profit > 0) as short_wins,
    COALESCE(SUM(profit) FILTER (WHERE profit > 0), 0) as total_profit,
    COALESCE(SUM(profit) FILTER (WHERE profit < 0), 0) as total_loss,
    COALESCE(MAX(profit), 0) as max_profit,
    COALESCE(MIN(profit), 0) as min_loss,
    COALESCE(AVG(profit) FILTER (WHERE profit > 0), 0) as avg_profit,
    COALESCE(AVG(profit) FILTER (WHERE profit < 0), 0) as avg_loss
  INTO
    v_total_trades,
    v_win_trades,
    v_loss_trades,
    v_long_trades,
    v_short_trades,
    v_long_trades_won,
    v_short_trades_won,
    v_total_profit,
    v_total_loss,
    v_largest_profit,
    v_largest_loss,
    v_average_profit,
    v_average_loss
  FROM journal_history
  WHERE user_id = p_user_id;

  -- Calculate derived metrics
  v_net_profit := v_total_profit + v_total_loss;

  IF v_total_loss != 0 THEN
    v_profit_factor := ABS(v_total_profit / v_total_loss);
  END IF;

  IF v_total_trades > 0 THEN
    v_win_rate := (v_win_trades::numeric / v_total_trades::numeric) * 100;
    v_expected_payoff := v_net_profit / v_total_trades;
  END IF;

  -- Calculate drawdown
  SELECT
    MAX(balance) as max_bal,
    MIN(balance) as min_bal
  INTO v_max_balance, v_min_balance
  FROM journal_history
  WHERE user_id = p_user_id;

  IF v_max_balance > 0 THEN
    v_drawdown_absolute := v_max_balance - v_min_balance;
    v_drawdown_relative := (v_drawdown_absolute / v_max_balance) * 100;
  END IF;

  -- Upsert into journal_summary
  INSERT INTO journal_summary (
    user_id,
    total_profit,
    total_loss,
    net_profit,
    profit_factor,
    win_rate,
    expected_payoff,
    total_trades,
    win_trades,
    loss_trades,
    long_trades,
    short_trades,
    long_trades_won,
    short_trades_won,
    largest_profit_trade,
    largest_loss_trade,
    average_profit_trade,
    average_loss_trade,
    balance_drawdown_absolute,
    balance_drawdown_relative,
    last_calculated_at
  ) VALUES (
    p_user_id,
    v_total_profit,
    v_total_loss,
    v_net_profit,
    v_profit_factor,
    v_win_rate,
    v_expected_payoff,
    v_total_trades,
    v_win_trades,
    v_loss_trades,
    v_long_trades,
    v_short_trades,
    v_long_trades_won,
    v_short_trades_won,
    v_largest_profit,
    v_largest_loss,
    v_average_profit,
    v_average_loss,
    v_drawdown_absolute,
    v_drawdown_relative,
    now()
  )
  ON CONFLICT (user_id)
  DO UPDATE SET
    total_profit = EXCLUDED.total_profit,
    total_loss = EXCLUDED.total_loss,
    net_profit = EXCLUDED.net_profit,
    profit_factor = EXCLUDED.profit_factor,
    win_rate = EXCLUDED.win_rate,
    expected_payoff = EXCLUDED.expected_payoff,
    total_trades = EXCLUDED.total_trades,
    win_trades = EXCLUDED.win_trades,
    loss_trades = EXCLUDED.loss_trades,
    long_trades = EXCLUDED.long_trades,
    short_trades = EXCLUDED.short_trades,
    long_trades_won = EXCLUDED.long_trades_won,
    short_trades_won = EXCLUDED.short_trades_won,
    largest_profit_trade = EXCLUDED.largest_profit_trade,
    largest_loss_trade = EXCLUDED.largest_loss_trade,
    average_profit_trade = EXCLUDED.average_profit_trade,
    average_loss_trade = EXCLUDED.average_loss_trade,
    balance_drawdown_absolute = EXCLUDED.balance_drawdown_absolute,
    balance_drawdown_relative = EXCLUDED.balance_drawdown_relative,
    last_calculated_at = EXCLUDED.last_calculated_at,
    updated_at = now();

  -- Return result as JSON
  v_result := json_build_object(
    'success', true,
    'total_trades', v_total_trades,
    'net_profit', v_net_profit,
    'profit_factor', v_profit_factor,
    'win_rate', v_win_rate
  );

  RETURN v_result;
END;
$$;
