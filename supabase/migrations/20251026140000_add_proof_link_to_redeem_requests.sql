/*
  # Add Proof Link to Redeem Requests

  1. Purpose
    - Allow admin to add link to screenshot proof that reward has been delivered
    - Optional field that can be added when marking request as completed

  2. New Field
    - proof_link: URL link to screenshot or document showing delivery proof

  3. Notes
    - This field is optional
    - Can be used for transparency and audit trail
    - Member can see this link in their redeem history
*/

-- Add proof_link column
ALTER TABLE redeem_requests
ADD COLUMN IF NOT EXISTS proof_link text;

-- Add comment
COMMENT ON COLUMN redeem_requests.proof_link IS
  'Optional URL link to screenshot or document proving reward delivery';
