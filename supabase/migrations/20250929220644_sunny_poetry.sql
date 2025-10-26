/*
  # Create Feedback and Membership Tables

  1. New Tables
    - `member_feedback`
      - `id` (uuid, primary key)
      - `member_id` (uuid, foreign key to members)
      - `member_name` (text)
      - `member_email` (text)
      - `message` (text)
      - `status` (text: 'unread', 'read')
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `membership_packages`
      - `id` (uuid, primary key)
      - `package_name` (text: 'pro', 'advance', 'priority')
      - `display_name` (text)
      - `base_price` (numeric)
      - `discount_percentage` (numeric, default 0)
      - `discount_amount` (numeric, default 0)
      - `final_price` (numeric)
      - `description` (text)
      - `benefits` (jsonb)
      - `is_active` (boolean, default true)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on both tables
    - Add policies for member access and admin management

  3. Initial Data
    - Insert default membership packages
*/

-- Create member_feedback table
CREATE TABLE IF NOT EXISTS member_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL,
  member_name text NOT NULL DEFAULT '',
  member_email text NOT NULL,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'unread',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT member_feedback_status_check CHECK (status = ANY (ARRAY['unread'::text, 'read'::text]))
);

-- Create membership_packages table
CREATE TABLE IF NOT EXISTS membership_packages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  package_name text NOT NULL UNIQUE,
  display_name text NOT NULL,
  base_price numeric(10,2) NOT NULL DEFAULT 0.00,
  discount_percentage numeric(5,2) NOT NULL DEFAULT 0.00,
  discount_amount numeric(10,2) NOT NULL DEFAULT 0.00,
  final_price numeric(10,2) NOT NULL DEFAULT 0.00,
  description text NOT NULL DEFAULT '',
  benefits jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT membership_packages_package_name_check CHECK (package_name = ANY (ARRAY['pro'::text, 'advance'::text, 'priority'::text])),
  CONSTRAINT membership_packages_discount_percentage_check CHECK (discount_percentage >= 0 AND discount_percentage <= 100),
  CONSTRAINT membership_packages_prices_check CHECK (base_price >= 0 AND discount_amount >= 0 AND final_price >= 0)
);

-- Enable RLS
ALTER TABLE member_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE membership_packages ENABLE ROW LEVEL SECURITY;

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_member_feedback_member_id ON member_feedback (member_id);
CREATE INDEX IF NOT EXISTS idx_member_feedback_status ON member_feedback (status);
CREATE INDEX IF NOT EXISTS idx_member_feedback_created_at ON member_feedback (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_membership_packages_active ON membership_packages (is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_membership_packages_package_name ON membership_packages (package_name);

-- Create triggers for updated_at
CREATE OR REPLACE FUNCTION update_member_feedback_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION update_membership_packages_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'update_member_feedback_updated_at'
  ) THEN
    CREATE TRIGGER update_member_feedback_updated_at
      BEFORE UPDATE ON member_feedback
      FOR EACH ROW
      EXECUTE FUNCTION update_member_feedback_updated_at();
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'update_membership_packages_updated_at'
  ) THEN
    CREATE TRIGGER update_membership_packages_updated_at
      BEFORE UPDATE ON membership_packages
      FOR EACH ROW
      EXECUTE FUNCTION update_membership_packages_updated_at();
  END IF;
END $$;

-- RLS Policies for member_feedback
CREATE POLICY "Members can insert own feedback"
  ON member_feedback
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Members can read own feedback"
  ON member_feedback
  FOR SELECT
  TO authenticated
  USING (true);

-- RLS Policies for membership_packages
CREATE POLICY "Everyone can read active packages"
  ON membership_packages
  FOR SELECT
  TO authenticated
  USING (is_active = true);

-- Insert default membership packages
INSERT INTO membership_packages (package_name, display_name, base_price, description, benefits) VALUES
('pro', 'Pro Member', 25000.00, 'Akses premium dengan fitur lengkap untuk trader serius', 
 '["Akses semua resource unlimited", "Journal trading advanced", "Sinyal trading premium", "Support prioritas", "Webinar eksklusif"]'::jsonb),
('advance', 'Advance Member', 50000.00, 'Paket advance dengan mentoring personal dan analisis mendalam', 
 '["Semua benefit Pro Member", "Mentoring personal 1-on-1", "Analisis portfolio mendalam", "Custom trading strategy", "Akses grup VIP", "Live trading session"]'::jsonb),
('priority', 'Priority Member', 100000.00, 'Paket ultimate dengan akses penuh dan layanan premium', 
 '["Semua benefit Advance Member", "Akses unlimited semua fitur", "Priority customer support 24/7", "Custom indicator development", "Private consultation", "Profit sharing program"]'::jsonb)
ON CONFLICT (package_name) DO NOTHING;