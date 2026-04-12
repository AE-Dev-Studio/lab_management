const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://mjvjmqnhvbrocvuculck.supabase.co';
const serviceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1qdmptcW5odmJyb2N2dWN1bGNrIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NTk3NTExNCwiZXhwIjoyMDkxNTUxMTE0fQ.nMKVPY9sJrh3YIoetiUnwZm4MwtqPBHGpDAdVGYKfGM';

const supabase = createClient(supabaseUrl, serviceKey);

async function setupDatabase() {
  console.log('🔧 Setting up database...\n');

  try {
    // Create tables using raw SQL
    const { error: sqlError } = await supabase.rpc('exec_sql', {
      sql: `
        -- Enable UUID extension
        CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

        -- Create technicians table
        CREATE TABLE IF NOT EXISTS technicians (
            id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            name TEXT NOT NULL,
            role TEXT DEFAULT 'technician',
            is_active BOOLEAN DEFAULT true,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );

        -- Create patients table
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

        -- Create reports table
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

        -- Create sessions table
        CREATE TABLE IF NOT EXISTS sessions (
            id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
            technician_id UUID NOT NULL REFERENCES technicians(id) ON DELETE CASCADE,
            token TEXT NOT NULL UNIQUE,
            expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );

        -- Create indexes
        CREATE INDEX IF NOT EXISTS idx_patients_patient_id ON patients(patient_id);
        CREATE INDEX IF NOT EXISTS idx_reports_patient_id ON reports(patient_id);
        CREATE INDEX IF NOT EXISTS idx_reports_technician_id ON reports(technician_id);
      `
    });

    if (sqlError) {
      console.log('⚠️  Note: RPC method not available, trying direct table creation...');
      console.log('Error:', sqlError.message);
    }

    // Try to insert demo user
    console.log('👤 Creating demo user...');
    const { data: userData, error: userError } = await supabase
      .from('technicians')
      .upsert({
        email: 'demo@lab.com',
        password_hash: '$2b$10$y/3JaN5rcIlGjGiLv0l8q.O7LpOLuZrJ25jZEMTgQFzI/wURHUs9a',
        name: 'Demo Technician',
        role: 'technician',
        is_active: true
      }, {
        onConflict: 'email',
        ignoreDuplicates: false
      })
      .select();

    if (userError) {
      console.error('❌ Error creating user:', userError.message);
      console.log('\n📋 Manual Setup Required:');
      console.log('1. Go to https://app.supabase.com');
      console.log('2. Select your project: DemoLabSystem');
      console.log('3. Go to SQL Editor');
      console.log('4. Copy and paste the SQL from: supabase/schema.sql');
      console.log('5. Click Run');
      console.log('6. Then run: supabase/create-user.sql');
      return;
    }

    console.log('✅ Demo user created successfully!');
    console.log('\n📧 Login Credentials:');
    console.log('   Email: demo@lab.com');
    console.log('   Password: demo123');
    console.log('\n🎉 Database setup complete!');

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    console.log('\nPlease run SQL manually in Supabase Dashboard.');
  }
}

setupDatabase();
