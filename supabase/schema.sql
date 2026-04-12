-- ============================================
-- Lab Management System Database Schema
-- For Supabase PostgreSQL
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- 1. TECHNICIANS TABLE
-- ============================================
CREATE TABLE technicians (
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
CREATE TABLE patients (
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
CREATE INDEX idx_patients_patient_id ON patients(patient_id);
CREATE INDEX idx_patients_patient_name ON patients(patient_name);

-- ============================================
-- 3. REPORTS TABLE
-- ============================================
CREATE TABLE reports (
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
CREATE INDEX idx_reports_patient_id ON reports(patient_id);
CREATE INDEX idx_reports_patient_name ON reports(patient_name);
CREATE INDEX idx_reports_technician_id ON reports(technician_id);
CREATE INDEX idx_reports_created_at ON reports(created_at DESC);
CREATE INDEX idx_reports_template_type ON reports(template_type);

-- ============================================
-- 4. SESSIONS TABLE
-- ============================================
CREATE TABLE sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    technician_id UUID NOT NULL REFERENCES technicians(id) ON DELETE CASCADE,
    token TEXT NOT NULL UNIQUE,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for session cleanup
CREATE INDEX idx_sessions_token ON sessions(token);
CREATE INDEX idx_sessions_expires_at ON sessions(expires_at);

-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- Enable RLS on all tables
ALTER TABLE technicians ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;

-- Technicians policies
CREATE POLICY "Technicians can view own data" 
ON technicians FOR SELECT 
USING (id = current_setting('app.current_user_id')::UUID OR 
       EXISTS (SELECT 1 FROM sessions WHERE token = current_setting('app.current_user_token') AND expires_at > NOW()));

-- Patients policies (viewable by all authenticated users)
CREATE POLICY "Authenticated users can view patients"
ON patients FOR SELECT
USING (EXISTS (SELECT 1 FROM sessions WHERE token = current_setting('app.current_user_token') AND expires_at > NOW()));

CREATE POLICY "Authenticated users can create patients"
ON patients FOR INSERT
WITH CHECK (EXISTS (SELECT 1 FROM sessions WHERE token = current_setting('app.current_user_token') AND expires_at > NOW()));

-- Reports policies
CREATE POLICY "Technicians can view own reports"
ON reports FOR SELECT
USING (technician_id = current_setting('app.current_user_id')::UUID);

CREATE POLICY "Technicians can create reports"
ON reports FOR INSERT
WITH CHECK (technician_id = current_setting('app.current_user_id')::UUID);

-- Sessions policies
CREATE POLICY "Users can view own sessions"
ON sessions FOR SELECT
USING (technician_id = current_setting('app.current_user_id')::UUID);

CREATE POLICY "Users can create own sessions"
ON sessions FOR INSERT
WITH CHECK (technician_id = current_setting('app.current_user_id')::UUID);

CREATE POLICY "Users can delete own sessions"
ON sessions FOR DELETE
USING (technician_id = current_setting('app.current_user_id')::UUID);

-- ============================================
-- FUNCTIONS
-- ============================================

-- Function to clean up expired sessions (run daily)
CREATE OR REPLACE FUNCTION cleanup_expired_sessions()
RETURNS void AS $$
BEGIN
    DELETE FROM sessions WHERE expires_at < NOW();
END;
$$ LANGUAGE plpgsql;

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_technicians_updated_at BEFORE UPDATE ON technicians
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_patients_updated_at BEFORE UPDATE ON patients
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reports_updated_at BEFORE UPDATE ON reports
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- STORAGE BUCKETS
-- ============================================

-- Create storage bucket for reports (execute in Supabase dashboard SQL editor)
-- Note: Bucket creation must be done via Supabase Dashboard or Storage API
-- Bucket name: 'reports'
-- Public: false (private access)
-- Allowed mime types: application/pdf

-- ============================================
-- DEMO DATA (Optional - for testing)
-- ============================================

-- Insert demo technician (password: demo123)
-- Note: In production, hash the password properly
INSERT INTO technicians (email, password_hash, name, role) VALUES
('demo@lab.com', '$2a$10$YourHashedPasswordHere', 'Demo Technician', 'technician');

-- Insert demo patients
INSERT INTO patients (patient_id, patient_name, age, sex, phone) VALUES
('PT-001', 'John Doe', '35', 'Male', '555-0101'),
('PT-002', 'Jane Smith', '28', 'Female', '555-0102');
