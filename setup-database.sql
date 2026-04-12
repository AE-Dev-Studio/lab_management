-- ============================================
-- LAB MANAGEMENT SYSTEM - DATABASE SETUP
-- Run this in Supabase SQL Editor
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- 1. TECHNICIANS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS technicians (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT DEFAULT 'technician' CHECK (role IN ('technician', 'admin')),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- 2. PATIENTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS patients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id TEXT NOT NULL,
    patient_name TEXT NOT NULL,
    age TEXT,
    sex TEXT,
    phone TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for patient search
CREATE INDEX IF NOT EXISTS idx_patients_patient_id ON patients(patient_id);
CREATE INDEX IF NOT EXISTS idx_patients_patient_name ON patients(patient_name);

-- ============================================
-- 3. REPORTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id TEXT NOT NULL,
    patient_name TEXT NOT NULL,
    technician_id UUID NOT NULL REFERENCES technicians(id),
    template_type TEXT NOT NULL,
    report_data JSONB NOT NULL,
    pdf_path TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for reports
CREATE INDEX IF NOT EXISTS idx_reports_patient_id ON reports(patient_id);
CREATE INDEX IF NOT EXISTS idx_reports_patient_name ON reports(patient_name);
CREATE INDEX IF NOT EXISTS idx_reports_technician_id ON reports(technician_id);
CREATE INDEX IF NOT EXISTS idx_reports_created_at ON reports(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reports_template_type ON reports(template_type);

-- ============================================
-- 4. SESSIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    technician_id UUID NOT NULL REFERENCES technicians(id) ON DELETE CASCADE,
    token TEXT NOT NULL UNIQUE,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for session cleanup
CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token);
CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);

-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- Enable RLS on all tables
ALTER TABLE technicians ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;

-- Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "Technicians can view own reports" ON reports;
DROP POLICY IF EXISTS "Technicians can create reports" ON reports;
DROP POLICY IF EXISTS "Users can view own sessions" ON sessions;
DROP POLICY IF EXISTS "Users can create own sessions" ON sessions;
DROP POLICY IF EXISTS "Users can delete own sessions" ON sessions;

-- Reports policies
CREATE POLICY "Technicians can view own reports"
ON reports FOR SELECT
USING (technician_id = auth.uid());

CREATE POLICY "Technicians can create reports"
ON reports FOR INSERT
WITH CHECK (technician_id = auth.uid());

-- Sessions policies
CREATE POLICY "Users can view own sessions"
ON sessions FOR SELECT
USING (technician_id = auth.uid());

CREATE POLICY "Users can create own sessions"
ON sessions FOR INSERT
WITH CHECK (technician_id = auth.uid());

CREATE POLICY "Users can delete own sessions"
ON sessions FOR DELETE
USING (technician_id = auth.uid());

-- ============================================
-- DEMO USER (password: demo123)
-- ============================================
INSERT INTO technicians (id, email, password_hash, name, role, is_active, created_at) 
SELECT 
    gen_random_uuid(), 
    'demo@lab.com', 
    '$2b$10$y/3JaN5rcIlGjGiLv0l8q.O7LpOLuZrJ25jZEMTgQFzI/wURHUs9a', 
    'Demo Technician', 
    'technician', 
    true, 
    NOW()
WHERE NOT EXISTS (SELECT 1 FROM technicians WHERE email = 'demo@lab.com');

-- ============================================
-- VERIFY SETUP
-- ============================================
SELECT 'Tables created successfully!' as status;
SELECT email, name, role, is_active FROM technicians WHERE email = 'demo@lab.com';
