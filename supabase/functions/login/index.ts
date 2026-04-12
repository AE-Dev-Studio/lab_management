// Supabase Edge Function for Login
// Deploy with: supabase functions deploy login

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import * as bcrypt from 'https://deno.land/x/bcrypt@v0.4.1/mod.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { email, password } = await req.json()

    // Create Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Get technician by email
    const { data: technician, error } = await supabaseClient
      .from('technicians')
      .select('*')
      .eq('email', email)
      .eq('is_active', true)
      .single()

    if (error || !technician) {
      return new Response(
        JSON.stringify({ success: false, error: 'Invalid email or password' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 401 }
      )
    }

    // Verify password
    const isValid = await bcrypt.compare(password, technician.password_hash)
    if (!isValid) {
      return new Response(
        JSON.stringify({ success: false, error: 'Invalid email or password' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 401 }
      )
    }

    // Create session token (simple JWT-like token)
    const token = crypto.randomUUID()
    
    // Calculate expiry (12 hours)
    const expiresAt = new Date()
    expiresAt.setHours(expiresAt.getHours() + 12)

    // Store session in database
    await supabaseClient.from('sessions').insert({
      technician_id: technician.id,
      token,
      expires_at: expiresAt.toISOString(),
    })

    return new Response(
      JSON.stringify({
        success: true,
        token,
        user: {
          id: technician.id,
          email: technician.email,
          name: technician.name,
          role: technician.role,
        },
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    )
  }
})
