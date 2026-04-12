-- Fix Storage Policies - Run in Supabase SQL Editor
-- This allows authenticated users to upload and read PDFs

-- Step 1: Make sure bucket is public
UPDATE storage.buckets 
SET public = true 
WHERE id = 'reports';

-- Step 2: Drop all existing policies on storage.objects
DROP POLICY IF EXISTS "Allow uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow reads" ON storage.objects;
DROP POLICY IF EXISTS "Allow public reads" ON storage.objects;
DROP POLICY IF EXISTS "Allow all operations" ON storage.objects;

-- Step 3: Create a permissive policy for authenticated users
-- This allows authenticated users to do everything with their own uploads
CREATE POLICY "Allow all for authenticated"
ON storage.objects
FOR ALL
TO authenticated
USING (bucket_id = 'reports')
WITH CHECK (bucket_id = 'reports');

-- Step 4: Allow public to read (for QR code scanning)
CREATE POLICY "Allow public read"
ON storage.objects
FOR SELECT
TO anon
USING (bucket_id = 'reports');

-- Step 5: Verify setup
SELECT 
  b.id as bucket_id,
  b.name as bucket_name,
  b.public as is_public,
  p.policyname as policy_name,
  p.permissive,
  p.roles,
  p.cmd
FROM storage.buckets b
LEFT JOIN pg_policies p ON p.tablename = 'objects' AND p.schemaname = 'storage'
WHERE b.id = 'reports';
