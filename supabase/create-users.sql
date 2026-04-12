-- Create Demo Technician (password: demo123)
INSERT INTO technicians (email, password_hash, name, role, is_active) 
SELECT 'demo@lab.com', '$2b$10$y/3JaN5rcIlGjGiLv0l8q.O7LpOLuZrJ25jZEMTgQFzI/wURHUs9a', 'Demo Technician', 'technician', true
WHERE NOT EXISTS (SELECT 1 FROM technicians WHERE email = 'demo@lab.com');

-- Create Admin User (password: admin123)
INSERT INTO technicians (email, password_hash, name, role, is_active) 
SELECT 'admin@lab.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Admin User', 'admin', true
WHERE NOT EXISTS (SELECT 1 FROM technicians WHERE email = 'admin@lab.com');

-- Verify users were created
SELECT email, name, role, is_active, created_at FROM technicians;
