import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseKey);

// Service role client for admin operations
export const supabaseAdmin = process.env.SUPABASE_SERVICE_ROLE_KEY
  ? createClient(supabaseUrl, process.env.SUPABASE_SERVICE_ROLE_KEY)
  : supabase;

// Storage-specific client with bypass key for S3 storage
export const supabaseStorage = process.env.SUPABASE_STORAGE_KEY
  ? createClient(supabaseUrl, process.env.SUPABASE_STORAGE_KEY)
  : supabaseAdmin;
