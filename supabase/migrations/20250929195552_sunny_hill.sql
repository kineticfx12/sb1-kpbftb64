/*
  # Create Storage Bucket for Resources

  1. Storage Setup
    - Create 'resources' bucket for PDF files
    - Set public access for file downloads
    - Configure proper policies for upload/download

  2. Security
    - Allow public read access for file downloads
    - Allow authenticated users to upload files
    - Organize files by category (weekly, daily, research, modules)
*/

-- Create the resources bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'resources',
  'resources', 
  true,
  157286400, -- 150MB in bytes
  ARRAY['application/pdf']
)
ON CONFLICT (id) DO NOTHING;

-- Allow public access to view/download files
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING (bucket_id = 'resources');

-- Allow authenticated users to upload files
CREATE POLICY "Authenticated users can upload files"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'resources');

-- Allow authenticated users to update files
CREATE POLICY "Authenticated users can update files"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'resources');

-- Allow authenticated users to delete files
CREATE POLICY "Authenticated users can delete files"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'resources');