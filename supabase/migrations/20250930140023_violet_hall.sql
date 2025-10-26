/*
  # Reset Resource Module System

  1. New Tables
    - `resource_modules` - Main table for all resource modules
    - `module_pages` - Individual pages within modules
    - `page_elements` - Elements on each page (text, image, shape, etc.)
  
  2. Security
    - No RLS (Row Level Security disabled)
    - Admin full access to all operations
  
  3. Features
    - Canvas-style editor support
    - A4 page sizing
    - Multi-page support
    - Element positioning and styling
    - Lock system for premium content
*/

-- Drop existing tables if they exist
DROP TABLE IF EXISTS resource_modules CASCADE;
DROP TABLE IF EXISTS module_pages CASCADE;
DROP TABLE IF EXISTS page_elements CASCADE;

-- Create main resource modules table
CREATE TABLE IF NOT EXISTS resource_modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text DEFAULT '',
  category text NOT NULL CHECK (category = ANY (ARRAY['weekly', 'daily', 'research', 'chart_patterns', 'smc', 'modules'])),
  cover_image_url text,
  total_pages integer DEFAULT 1,
  lock_from_page integer DEFAULT 0,
  is_published boolean DEFAULT true,
  access_level text DEFAULT 'basic' CHECK (access_level = ANY (ARRAY['basic', 'pro', 'advance', 'priority', 'admin'])),
  estimated_read_time integer DEFAULT 5,
  author_id text DEFAULT 'admin',
  tags text[] DEFAULT '{}',
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create module pages table
CREATE TABLE IF NOT EXISTS module_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id uuid NOT NULL REFERENCES resource_modules(id) ON DELETE CASCADE,
  page_number integer NOT NULL,
  background_type text DEFAULT 'solid' CHECK (background_type = ANY (ARRAY['solid', 'gradient', 'image'])),
  background_color text DEFAULT '#ffffff',
  background_gradient_start text,
  background_gradient_end text,
  background_gradient_direction text DEFAULT 'vertical' CHECK (background_gradient_direction = ANY (ARRAY['horizontal', 'vertical', 'diagonal'])),
  background_image_url text,
  background_opacity numeric(3,2) DEFAULT 1.0,
  page_settings jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(module_id, page_number)
);

-- Create page elements table
CREATE TABLE IF NOT EXISTS page_elements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page_id uuid NOT NULL REFERENCES module_pages(id) ON DELETE CASCADE,
  element_type text NOT NULL CHECK (element_type = ANY (ARRAY['text', 'image', 'shape', 'list', 'divider', 'video'])),
  x_position numeric(10,2) NOT NULL DEFAULT 0,
  y_position numeric(10,2) NOT NULL DEFAULT 0,
  width numeric(10,2) NOT NULL DEFAULT 100,
  height numeric(10,2) NOT NULL DEFAULT 50,
  z_index integer DEFAULT 1,
  opacity numeric(3,2) DEFAULT 1.0,
  rotation numeric(5,2) DEFAULT 0,
  is_locked boolean DEFAULT false,
  element_data jsonb NOT NULL DEFAULT '{}',
  style_data jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_resource_modules_category ON resource_modules(category);
CREATE INDEX IF NOT EXISTS idx_resource_modules_published ON resource_modules(is_published) WHERE is_published = true;
CREATE INDEX IF NOT EXISTS idx_resource_modules_created_at ON resource_modules(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_module_pages_module_id ON module_pages(module_id);
CREATE INDEX IF NOT EXISTS idx_module_pages_page_number ON module_pages(page_number);
CREATE INDEX IF NOT EXISTS idx_page_elements_page_id ON page_elements(page_id);
CREATE INDEX IF NOT EXISTS idx_page_elements_z_index ON page_elements(z_index);

-- Create update triggers
CREATE OR REPLACE FUNCTION update_resource_modules_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION update_module_pages_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION update_page_elements_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_resource_modules_updated_at
  BEFORE UPDATE ON resource_modules
  FOR EACH ROW
  EXECUTE FUNCTION update_resource_modules_updated_at();

CREATE TRIGGER trigger_update_module_pages_updated_at
  BEFORE UPDATE ON module_pages
  FOR EACH ROW
  EXECUTE FUNCTION update_module_pages_updated_at();

CREATE TRIGGER trigger_update_page_elements_updated_at
  BEFORE UPDATE ON page_elements
  FOR EACH ROW
  EXECUTE FUNCTION update_page_elements_updated_at();

-- Insert dummy data for testing
INSERT INTO resource_modules (title, description, category, cover_image_url, total_pages, lock_from_page, estimated_read_time) VALUES
('Weekly Market Outlook - Januari 2025', 'Analisis mendalam pasar mingguan dengan prediksi dan strategi trading', 'weekly', 'https://images.pexels.com/photos/6801648/pexels-photo-6801648.jpeg', 5, 3, 15),
('Daily Trading Analysis', 'Analisis harian kondisi market dan peluang trading hari ini', 'daily', 'https://images.pexels.com/photos/7567443/pexels-photo-7567443.jpeg', 5, 2, 10),
('Fundamental Analysis Report', 'Riset mendalam tentang kondisi ekonomi global dan dampaknya terhadap trading', 'research', 'https://images.pexels.com/photos/6801874/pexels-photo-6801874.jpeg', 5, 4, 20),
('Chart Pattern Mastery', 'Panduan lengkap mengenali dan trading dengan chart pattern', 'chart_patterns', 'https://images.pexels.com/photos/7567526/pexels-photo-7567526.jpeg', 5, 3, 18),
('Smart Money Concept Guide', 'Memahami pergerakan institutional money dan cara mengikutinya', 'smc', 'https://images.pexels.com/photos/6801647/pexels-photo-6801647.jpeg', 5, 2, 25),
('Trading Psychology Masterclass', 'Video pembelajaran tentang psikologi trading dan manajemen emosi', 'modules', 'https://images.pexels.com/photos/7567442/pexels-photo-7567442.jpeg', 5, 3, 30);

-- Insert dummy pages for each module
DO $$
DECLARE
  module_record RECORD;
  page_num INTEGER;
BEGIN
  FOR module_record IN SELECT id FROM resource_modules LOOP
    FOR page_num IN 1..5 LOOP
      INSERT INTO module_pages (module_id, page_number, background_color) 
      VALUES (module_record.id, page_num, '#ffffff');
    END LOOP;
  END LOOP;
END $$;

-- Insert dummy elements for each page
DO $$
DECLARE
  page_record RECORD;
BEGIN
  FOR page_record IN SELECT id, page_number FROM module_pages LOOP
    -- Add title element for first page
    IF page_record.page_number = 1 THEN
      INSERT INTO page_elements (page_id, element_type, x_position, y_position, width, height, z_index, element_data) VALUES
      (page_record.id, 'text', 50, 80, 500, 60, 1, '{"text": "Module Title", "fontSize": 32, "fontWeight": "bold", "color": "#1e293b", "textAlign": "center", "fontFamily": "Inter"}');
    END IF;
    
    -- Add content elements
    INSERT INTO page_elements (page_id, element_type, x_position, y_position, width, height, z_index, element_data) VALUES
    (page_record.id, 'text', 50, 150 + (page_record.page_number * 20), 500, 200, 2, '{"text": "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.", "fontSize": 16, "fontWeight": "normal", "color": "#475569", "textAlign": "left", "fontFamily": "Inter"}'),
    (page_record.id, 'shape', 50, 380, 200, 100, 1, '{"shapeType": "rectangle", "fillColor": "#3b82f6", "strokeColor": "#1e40af", "strokeWidth": 2}'),
    (page_record.id, 'divider', 50, 500, 500, 2, 1, '{"thickness": 2, "color": "#e2e8f0", "style": "solid"}');
  END LOOP;
END $$;