-- Fix storage bucket policies for PDF uploads
-- Run this in Supabase SQL Editor

-- First, check if bucket exists
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM storage.buckets WHERE id = 'reports') THEN
    INSERT INTO storage.buckets (id, name, public)
    VALUES ('reports', 'reports', true);
  END IF;
END $$;

-- Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "Allow authenticated uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated reads" ON storage.objects;
DROP POLICY IF EXISTS "Allow public reads" ON storage.objects;
DROP POLICY IF EXISTS "Allow uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow reads" ON storage.objects;

-- Create policy to allow authenticated users to upload
CREATE POLICY "Allow uploads"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'reports');

-- Create policy to allow authenticated users to read
CREATE POLICY "Allow reads"
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'reports');

-- Create policy to allow public reads (for QR code access)
CREATE POLICY "Allow public reads"
ON storage.objects
FOR SELECT
TO anon
USING (bucket_id = 'reports');

-- Verify bucket
SELECT id, name, public FROM storage.buckets WHERE id = 'reports';
