/*
  # Update Member Types and Account Limits

  1. Schema Changes
    - Update member_type check constraint to include new levels
    - Add Priority level with unlimited accounts
  
  2. New Member Types
    - regular: Max 2 accounts
    - pro: Max 5 accounts  
    - advance: Max 10 accounts
    - priority: Unlimited accounts
    - admin: Unlimited accounts (existing)
*/

-- Update the check constraint for member_type to include new levels
ALTER TABLE members DROP CONSTRAINT IF EXISTS members_member_type_check;

ALTER TABLE members ADD CONSTRAINT members_member_type_check 
CHECK (member_type = ANY (ARRAY['regular'::text, 'pro'::text, 'advance'::text, 'priority'::text, 'admin'::text]));

-- Update existing 'vip' members to 'pro' if any exist
UPDATE members SET member_type = 'pro' WHERE member_type = 'vip';