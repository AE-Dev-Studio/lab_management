INSERT INTO technicians (id, email, password_hash, name, role, is_active, created_at) VALUES
(gen_random_uuid(), 'demo@lab.com', '$2b$10$y/3JaN5rcIlGjGiLv0l8q.O7LpOLuZrJ25jZEMTgQFzI/wURHUs9a', 'Demo Technician', 'technician', true, NOW())
ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash;

SELECT email, name, role, is_active FROM technicians WHERE email = 'demo@lab.com';
