/*
  # PDF Editor System with Module Management and Access Control

  1. New Tables
    - `pdf_modules` - Store PDF module metadata and content
    - `module_access_logs` - Track member access to modules
    - `module_categories` - Organize modules by category
    
  2. Security
    - No RLS for development ease
    - Admin-only access to editing functions
    - Member access based on subscription tier
    
  3. Features
    - Page-level content locking
    - Module versioning
    - Access analytics
    - Content protection
*/

-- PDF Modules table for storing module content and metadata
CREATE TABLE IF NOT EXISTS pdf_modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text DEFAULT '',
  category text NOT NULL CHECK (category IN ('weekly', 'daily', 'research', 'modules', 'chart_patterns', 'smc')),
  cover_image_url text,
  content_data jsonb NOT NULL DEFAULT '{"pages": [], "metadata": {}}',
  locked_pages integer[] DEFAULT '{}',
  lock_from_page integer DEFAULT 0,
  is_published boolean DEFAULT false,
  version integer DEFAULT 1,
  author_id text DEFAULT 'admin',
  total_pages integer DEFAULT 1,
  estimated_read_time integer DEFAULT 5,
  access_level text DEFAULT 'basic' CHECK (access_level IN ('basic', 'pro', 'advance', 'priority', 'admin')),
  tags text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Module Categories for organization
CREATE TABLE IF NOT EXISTS module_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  display_name text NOT NULL,
  description text DEFAULT '',
  icon text DEFAULT 'FileText',
  color_scheme text DEFAULT 'blue',
  sort_order integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Module Access Logs for analytics
CREATE TABLE IF NOT EXISTS module_access_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id uuid REFERENCES pdf_modules(id) ON DELETE CASCADE,
  member_email text NOT NULL,
  member_type text NOT NULL,
  page_accessed integer NOT NULL,
  access_granted boolean DEFAULT true,
  access_duration integer DEFAULT 0,
  device_info text,
  ip_address text,
  accessed_at timestamptz DEFAULT now()
);

-- Insert default categories
INSERT INTO module_categories (name, display_name, description, icon, color_scheme, sort_order) VALUES
('weekly', 'Weekly Outlook', 'Weekly market analysis and trading outlook', 'Calendar', 'blue', 1),
('daily', 'Daily Outlook', 'Daily market updates and analysis', 'TrendingUp', 'green', 2),
('research', 'Market Research', 'In-depth market research and reports', 'BookOpen', 'purple', 3),
('modules', 'Video Modules', 'Educational video content and tutorials', 'Play', 'red', 4),
('chart_patterns', 'Chart Patterns', 'Technical analysis and chart pattern guides', 'BarChart3', 'orange', 5),
('smc', 'Smart Money Concept', 'Institutional trading concepts and strategies', 'Brain', 'cyan', 6)
ON CONFLICT (name) DO NOTHING;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_pdf_modules_category ON pdf_modules(category);
CREATE INDEX IF NOT EXISTS idx_pdf_modules_published ON pdf_modules(is_published) WHERE is_published = true;
CREATE INDEX IF NOT EXISTS idx_pdf_modules_created_at ON pdf_modules(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_module_access_logs_module_id ON module_access_logs(module_id);
CREATE INDEX IF NOT EXISTS idx_module_access_logs_member_email ON module_access_logs(member_email);
CREATE INDEX IF NOT EXISTS idx_module_access_logs_accessed_at ON module_access_logs(accessed_at DESC);

-- Create trigger function for updating updated_at
CREATE OR REPLACE FUNCTION update_pdf_modules_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
DROP TRIGGER IF EXISTS update_pdf_modules_updated_at ON pdf_modules;
CREATE TRIGGER update_pdf_modules_updated_at
  BEFORE UPDATE ON pdf_modules
  FOR EACH ROW
  EXECUTE FUNCTION update_pdf_modules_updated_at();