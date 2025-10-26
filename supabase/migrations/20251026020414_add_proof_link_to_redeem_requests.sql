-- Add proof_link column
ALTER TABLE redeem_requests
ADD COLUMN IF NOT EXISTS proof_link text;

-- Add comment
COMMENT ON COLUMN redeem_requests.proof_link IS
  'Optional URL link to screenshot or document proving reward delivery';
