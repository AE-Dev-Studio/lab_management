-- Fix storage bucket and policies
-- Run this in Supabase SQL Editor

-- Make bucket public
update storage.buckets set public = true where id = 'reports';

-- Drop existing policies
DROP POLICY IF EXISTS "Allow uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow reads" ON storage.objects;
DROP POLICY IF EXISTS "Allow public reads" ON storage.objects;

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

-- Verify
SELECT id, name, public FROM storage.buckets WHERE id = 'reports';
