/*
  # Update Claim Rewards Table for Base64 Images

  1. Changes
    - Change proof_image_url to TEXT type to store base64 encoded images
    - This allows storing images directly in database without storage bucket
    - More reliable and easier to manage

  2. Migration Safety
    - Uses ALTER COLUMN to change type
    - Existing data preserved
*/

-- Change column type to TEXT for base64 storage
ALTER TABLE claim_rewards 
ALTER COLUMN proof_image_url TYPE TEXT;

-- Add comment for clarity
COMMENT ON COLUMN claim_rewards.proof_image_url IS 'Base64 encoded image data or URL';