/*
  # Add Rejection Reason and Refund Logic
  
  1. Purpose
    - Track rejection reasons for transparency
    - Implement automatic refund based on reason
    - Add refund tracking fields
  
  2. New Fields
    - rejection_reason: Reason for rejection (Fraud, Gambling, Other)
    - refund_percentage: Percentage of points to refund
    - refund_amount: Actual KFP points refunded
    - is_refunded: Track if refund has been processed
  
  3. Refund Rules
    - Normal rejection (Other): 100% refund
    - Fraud/Scam: 10% refund (penalty for dishonesty)
    - Gambling: 80% refund (penalty for rule violation)
*/

-- Add new columns to redeem_requests
ALTER TABLE redeem_requests 
ADD COLUMN IF NOT EXISTS rejection_reason text,
ADD COLUMN IF NOT EXISTS refund_percentage integer DEFAULT 100,
ADD COLUMN IF NOT EXISTS refund_amount bigint DEFAULT 0,
ADD COLUMN IF NOT EXISTS is_refunded boolean DEFAULT false;

-- Add constraint for rejection reason
ALTER TABLE redeem_requests
DROP CONSTRAINT IF EXISTS valid_rejection_reason;

ALTER TABLE redeem_requests
ADD CONSTRAINT valid_rejection_reason 
CHECK (rejection_reason IS NULL OR rejection_reason IN ('fraud', 'gambling', 'other', 'manual'));

-- Create function to calculate refund based on reason
CREATE OR REPLACE FUNCTION calculate_refund_amount(
  p_points_spent bigint,
  p_rejection_reason text
)
RETURNS bigint AS $$
BEGIN
  CASE p_rejection_reason
    WHEN 'fraud' THEN
      RETURN FLOOR(p_points_spent * 0.10);  -- 10% for fraud
    WHEN 'gambling' THEN
      RETURN FLOOR(p_points_spent * 0.80);  -- 80% for gambling
    ELSE
      RETURN p_points_spent;  -- 100% for other reasons
  END CASE;
END;
$$ LANGUAGE plpgsql;

-- Create function to process rejection and refund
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
    total_kfp_points = total_kfp_points + v_refund_amount,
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
END;
$$ LANGUAGE plpgsql;

-- Create function to process KFP deduction on submission
CREATE OR REPLACE FUNCTION deduct_kfp_on_submission(
  p_user_id uuid,
  p_points_to_deduct bigint
)
RETURNS boolean AS $$
DECLARE
  v_current_points bigint;
BEGIN
  -- Get current KFP balance
  SELECT total_kfp_points INTO v_current_points
  FROM kfp_summary
  WHERE user_id = p_user_id;
  
  -- Check if sufficient balance
  IF v_current_points IS NULL OR v_current_points < p_points_to_deduct THEN
    RETURN false;
  END IF;
  
  -- Deduct points
  UPDATE kfp_summary
  SET 
    total_kfp_points = total_kfp_points - p_points_to_deduct,
    updated_at = NOW()
  WHERE user_id = p_user_id;
  
  RETURN true;
END;
$$ LANGUAGE plpgsql;

-- Comments
COMMENT ON COLUMN redeem_requests.rejection_reason IS 
  'Reason for rejection: fraud (10% refund), gambling (80% refund), other (100% refund)';

COMMENT ON COLUMN redeem_requests.refund_percentage IS 
  'Percentage of points refunded based on rejection reason';

COMMENT ON COLUMN redeem_requests.refund_amount IS 
  'Actual KFP points refunded to member';

COMMENT ON FUNCTION process_rejection_and_refund IS 
  'Handles rejection with automatic refund calculation based on reason';

COMMENT ON FUNCTION deduct_kfp_on_submission IS 
  'Deducts KFP points when member submits redeem request';