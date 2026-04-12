-- Create storage bucket for PDF reports
-- Run this in Supabase SQL Editor

-- Create the bucket
insert into storage.buckets (id, name, public)
values ('reports', 'reports', false);

-- Allow authenticated users to upload to their own reports
CREATE POLICY "Allow authenticated uploads" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'reports' AND auth.uid() IS NOT NULL);

-- Allow authenticated users to read their own reports  
CREATE POLICY "Allow authenticated reads" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'reports');

-- Allow public to read reports (for QR code access)
CREATE POLICY "Allow public reads" ON storage.objects
  FOR SELECT TO anon
  USING (bucket_id = 'reports');
