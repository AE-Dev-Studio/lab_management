require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceKey) {
  console.error('❌ Missing environment variables');
  console.error('Please create a .env file with:');
  console.error('  NEXT_PUBLIC_SUPABASE_URL=your-project-url');
  console.error('  SUPABASE_SERVICE_ROLE_KEY=your-service-role-key');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceKey);

async function setupDatabase() {
  console.log('🔧 Setting up database...\n');

  try {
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
      console.log('2. Select your project');
      console.log('3. Go to SQL Editor');
      console.log('4. Copy and paste the SQL from: supabase/schema.sql');
      console.log('5. Click Run');
      console.log('6. Then run: create-admin-user.sql');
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