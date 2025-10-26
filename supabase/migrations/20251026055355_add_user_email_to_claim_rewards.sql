/*
  # Add user_email to claim_rewards table
  
  1. Changes
    - Add `user_email` column to `claim_rewards` table
    - This helps identify the user who made the claim request
  
  2. Notes
    - Column is nullable to not break existing data
    - Email will be populated from members table during insert
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'claim_rewards' AND column_name = 'user_email'
  ) THEN
    ALTER TABLE claim_rewards ADD COLUMN user_email text;
  END IF;
END $$;
