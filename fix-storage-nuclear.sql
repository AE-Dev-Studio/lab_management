-- NUCLEAR OPTION: Disable RLS completely on storage
-- Run this in Supabase SQL Editor

-- Step 1: Create bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('reports', 'reports', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Step 2: Disable RLS on storage.objects (allows everything)
ALTER TABLE storage.objects DISABLE ROW LEVEL SECURITY;

-- Step 3: Drop all existing policies
DO $$
DECLARE
    pol RECORD;
BEGIN
    FOR pol IN SELECT policyname FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON storage.objects', pol.policyname);
    END LOOP;
END $$;

-- Step 4: Create permissive policies
CREATE POLICY "Allow all"
ON storage.objects
FOR ALL
TO PUBLIC
USING (true)
WITH CHECK (true);

-- Step 5: Verify
SELECT 
    b.id,
    b.name,
    b.public,
    relrowsecurity as rls_enabled
FROM storage.buckets b
LEFT JOIN pg_class ON pg_class.relname = 'objects'
WHERE b.id = 'reports';
