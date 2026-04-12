-- Create Admin User
-- Run this in Supabase SQL Editor
-- Password: admin123

-- First, delete existing admin if exists (to update password)
DELETE FROM technicians WHERE email = 'admin@lab.com';

-- Create new admin with correct hash
INSERT INTO technicians (id, email, password_hash, name, role, is_active, created_at)
VALUES (
    gen_random_uuid(),
    'admin@lab.com',
    '$2b$10$8OIMgkEupxLbHgAMDUatUOkHyfqHQib1BX.Fgppc9ugB5s9wl8wtq',  -- password: admin123
    'Administrator',
    'admin',
    true,
    NOW()
);

-- Enable RLS bypass for service role (important for admin updates)
ALTER TABLE technicians DISABLE ROW LEVEL SECURITY;

-- Verify admin was created
SELECT id, email, name, role, is_active FROM technicians WHERE email = 'admin@lab.com';