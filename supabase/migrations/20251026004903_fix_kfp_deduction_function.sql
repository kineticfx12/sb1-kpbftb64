/*
  # Fix KFP Deduction Function
  
  1. Updates
    - Add updated_at column if not exists
    - Fix deduction function to handle missing records
    - Create record if user doesn't have kfp_summary yet
    - Better error handling
*/

-- Add updated_at column if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'kfp_summary' AND column_name = 'updated_at'
  ) THEN
    ALTER TABLE kfp_summary ADD COLUMN updated_at timestamptz DEFAULT NOW();
  END IF;
END $$;

-- Drop and recreate the deduction function with better logic
DROP FUNCTION IF EXISTS deduct_kfp_on_submission(uuid, bigint);

CREATE OR REPLACE FUNCTION deduct_kfp_on_submission(
  p_user_id uuid,
  p_points_to_deduct bigint
)
RETURNS boolean AS $$
DECLARE
  v_current_points bigint;
  v_record_exists boolean;
BEGIN
  -- Check if record exists
  SELECT EXISTS(
    SELECT 1 FROM kfp_summary WHERE user_id = p_user_id
  ) INTO v_record_exists;
  
  -- If no record exists, create one with 0 points
  IF NOT v_record_exists THEN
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
      created_at,
      updated_at
    ) VALUES (
      p_user_id,
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      NOW(),
      NOW()
    );
    v_current_points := 0;
  ELSE
    -- Get current KFP balance
    SELECT COALESCE(total_kfp_points, 0) INTO v_current_points
    FROM kfp_summary
    WHERE user_id = p_user_id;
  END IF;
  
  -- Check if sufficient balance
  IF v_current_points < p_points_to_deduct THEN
    RAISE EXCEPTION 'Insufficient KFP balance. Current: %, Required: %', v_current_points, p_points_to_deduct;
  END IF;
  
  -- Deduct points
  UPDATE kfp_summary
  SET 
    total_kfp_points = total_kfp_points - p_points_to_deduct,
    updated_at = NOW()
  WHERE user_id = p_user_id;
  
  -- Verify the update was successful
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Failed to update KFP balance';
  END IF;
  
  RETURN true;
  
EXCEPTION
  WHEN OTHERS THEN
    RAISE EXCEPTION 'KFP deduction error: %', SQLERRM;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Also fix the refund process to handle missing updated_at
DROP FUNCTION IF EXISTS process_rejection_and_refund(uuid, text, text);

CREATE OR REPLACE FUNCTION process_rejection_and_refund(
  p_request_id uuid,
  p_rejection_reason text,
  p_admin_notes text DEFAULT NULL
)
RETURNS jsonb AS $$
DECLARE
  v_request record;
  v_refund_amount bigint;
  v_refund_percentage integer;
BEGIN
  -- Get request details
  SELECT * INTO v_request
  FROM redeem_requests
  WHERE id = p_request_id;
  
  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Request not found'
    );
  END IF;
  
  -- Calculate refund
  v_refund_amount := calculate_refund_amount(
    v_request.points_spent,
    p_rejection_reason
  );
  
  -- Calculate percentage
  v_refund_percentage := CASE p_rejection_reason
    WHEN 'fraud' THEN 10
    WHEN 'gambling' THEN 80
    ELSE 100
  END;
  
  -- Update request status
  UPDATE redeem_requests
  SET 
    status = 'rejected',
    rejection_reason = p_rejection_reason,
    refund_amount = v_refund_amount,
    refund_percentage = v_refund_percentage,
    is_refunded = false,
    processed_at = NOW(),
    admin_notes = COALESCE(p_admin_notes, admin_notes)
  WHERE id = p_request_id;
  
  -- Refund points to kfp_summary
  UPDATE kfp_summary
  SET 
    total_kfp_points = COALESCE(total_kfp_points, 0) + v_refund_amount,
    updated_at = NOW()
  WHERE user_id = v_request.user_id;
  
  -- Mark as refunded
  UPDATE redeem_requests
  SET is_refunded = true
  WHERE id = p_request_id;
  
  RETURN jsonb_build_object(
    'success', true,
    'refund_amount', v_refund_amount,
    'refund_percentage', v_refund_percentage,
    'original_amount', v_request.points_spent
  );
  
EXCEPTION
  WHEN OTHERS THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', SQLERRM
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION deduct_kfp_on_submission TO authenticated, anon;
GRANT EXECUTE ON FUNCTION process_rejection_and_refund TO authenticated, anon;