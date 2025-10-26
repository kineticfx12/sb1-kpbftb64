/*
  # Create canvas_documents table

  1. New Tables
    - `canvas_documents`
      - `id` (uuid, primary key)
      - `title` (text, not null)
      - `description` (text)
      - `category` (text, not null)
      - `document_data` (jsonb, not null)
      - `cover_url` (text)
      - `lock_from_page` (integer, default 0)
      - `is_published` (boolean, default true)
      - `created_at` (timestamp with time zone, default now())
      - `updated_at` (timestamp with time zone, default now())
      - `author` (text, not null)

  2. Indexes
    - Index on category for filtering
    - Index on is_published for filtering
    - Index on created_at for ordering

  3. Triggers
    - Auto-update updated_at timestamp
*/

CREATE TABLE IF NOT EXISTS canvas_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  category text NOT NULL,
  document_data jsonb NOT NULL,
  cover_url text,
  lock_from_page integer DEFAULT 0 NOT NULL,
  is_published boolean DEFAULT true NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,
  author text NOT NULL
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_canvas_documents_category ON canvas_documents(category);
CREATE INDEX IF NOT EXISTS idx_canvas_documents_published ON canvas_documents(is_published) WHERE is_published = true;
CREATE INDEX IF NOT EXISTS idx_canvas_documents_created_at ON canvas_documents(created_at DESC);

-- Create trigger function for updating updated_at
CREATE OR REPLACE FUNCTION update_canvas_documents_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
CREATE TRIGGER update_canvas_documents_updated_at
  BEFORE UPDATE ON canvas_documents
  FOR EACH ROW
  EXECUTE FUNCTION update_canvas_documents_updated_at();