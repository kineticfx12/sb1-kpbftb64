/*
  # Create Refund KFP Points Function

  1. New Functions
    - `refund_kfp_points` - Function to add back KFP points when claim is rejected
      - Parameters:
        - `p_user_id` (uuid) - User ID to refund
        - `p_points` (numeric) - Points to refund
      - Returns: void
      - Description: Adds points back to user's KFP summary

  2. Security
    - Function is SECURITY DEFINER (runs with creator privileges)
    - NO RLS as per Dashboard V2 pattern

  3. Migration Safety
    - Uses IF EXISTS patterns
    - Safe to re-run
*/

-- Create refund KFP points function
CREATE OR REPLACE FUNCTION refund_kfp_points(
  p_user_id uuid,
  p_points numeric
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Add points back to kfp_summary
  UPDATE kfp_summary
  SET 
    total_points = total_points + p_points,
    updated_at = now()
  WHERE user_id = p_user_id;

  -- If user doesn't have a KFP summary yet, create one
  IF NOT FOUND THEN
    INSERT INTO kfp_summary (user_id, total_points, total_pips)
    VALUES (p_user_id, p_points, 0)
    ON CONFLICT (user_id) 
    DO UPDATE SET
      total_points = kfp_summary.total_points + p_points,
      updated_at = now();
  END IF;
END;
$$;