-- Fix Storage RLS - Run this in Supabase SQL Editor

-- Step 1: Enable storage for authenticated users with full permissions
DROP POLICY IF EXISTS "Allow uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow reads" ON storage.objects;
DROP POLICY IF EXISTS "Allow all operations" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated all" ON storage.objects;

-- Create a permissive policy that allows all authenticated operations
CREATE POLICY "Allow authenticated all operations"
ON storage.objects
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- Allow public reads for QR codes
DROP POLICY IF EXISTS "Allow public reads" ON storage.objects;
CREATE POLICY "Allow public reads"
ON storage.objects
FOR SELECT
TO anon
USING (true);

-- Make bucket public
UPDATE storage.buckets SET public = true WHERE id = 'reports';

-- Verify
SELECT * FROM storage.buckets WHERE id = 'reports';
SELECT * FROM pg_policies WHERE tablename = 'objects' AND schemaname = 'storage';
