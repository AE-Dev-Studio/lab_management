import { supabase, supabaseAdmin } from './supabase';
import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { Technician, Session } from './database.types';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'your-secret-key-min-32-characters-long'
);

const SESSION_DURATION_HOURS = 12;

// Types
export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: 'technician' | 'admin';
}

export interface AuthResult {
  success: boolean;
  user?: AuthUser;
  token?: string;
  error?: string;
}

// Register new technician (admin only)
export async function registerTechnician(
  email: string,
  password: string,
  name: string
): Promise<AuthResult> {
  try {
    // Check if email already exists
    const { data: existing } = await supabaseAdmin
      .from('technicians')
      .select('id')
      .eq('email', email)
      .single();

    if (existing) {
      return { success: false, error: 'Email already registered' };
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Create technician
    const { data: technician, error } = await supabaseAdmin
      .from('technicians')
      .insert({
        email,
        password_hash: passwordHash,
        name,
        role: 'technician',
        is_active: true,
      })
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      user: {
        id: technician.id,
        email: technician.email,
        name: technician.name,
        role: technician.role,
      },
    };
  } catch (error: any) {
    console.error('Registration error:', error);
    return { success: false, error: error.message };
  }
}

// Login technician
export async function loginTechnician(
  email: string,
  password: string
): Promise<AuthResult> {
  try {
    // Get technician by email
    const { data: technician, error } = await supabaseAdmin
      .from('technicians')
      .select('*')
      .eq('email', email)
      .eq('is_active', true)
      .single();

    if (error || !technician) {
      return { success: false, error: 'Invalid email or password' };
    }

    // Verify password
    const isValid = await bcrypt.compare(password, technician.password_hash);
    if (!isValid) {
      return { success: false, error: 'Invalid email or password' };
    }

    // Create JWT token
    const token = await new SignJWT({
      sub: technician.id,
      email: technician.email,
      name: technician.name,
      role: technician.role,
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime(`${SESSION_DURATION_HOURS}h`)
      .sign(JWT_SECRET);

    // Calculate expiry date
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + SESSION_DURATION_HOURS);

    // Store session in database
    await supabaseAdmin.from('sessions').insert({
      technician_id: technician.id,
      token,
      expires_at: expiresAt.toISOString(),
    });

    return {
      success: true,
      user: {
        id: technician.id,
        email: technician.email,
        name: technician.name,
        role: technician.role,
      },
      token,
    };
  } catch (error: any) {
    console.error('Login error:', error);
    return { success: false, error: error.message };
  }
}

// Verify JWT token
export async function verifyToken(token: string): Promise<AuthUser | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    
    return {
      id: payload.sub as string,
      email: payload.email as string,
      name: payload.name as string,
      role: payload.role as 'technician' | 'admin',
    };
  } catch {
    return null;
  }
}

// Logout technician
export async function logoutTechnician(token: string): Promise<void> {
  try {
    await supabaseAdmin.from('sessions').delete().eq('token', token);
  } catch (error) {
    console.error('Logout error:', error);
  }
}

// Get current user from token
export async function getCurrentUser(token: string): Promise<AuthUser | null> {
  // First verify JWT
  const user = await verifyToken(token);
  if (!user) return null;

  // Check if session exists and is not expired
  const { data: session } = await supabaseAdmin
    .from('sessions')
    .select('*')
    .eq('token', token)
    .gt('expires_at', new Date().toISOString())
    .single();

  if (!session) return null;

  return user;
}

// Clean up expired sessions (call this periodically)
export async function cleanupExpiredSessions(): Promise<void> {
  try {
    await supabaseAdmin
      .from('sessions')
      .delete()
      .lt('expires_at', new Date().toISOString());
  } catch (error) {
    console.error('Cleanup error:', error);
  }
}

// Get session expiry time
export async function getSessionExpiry(token: string): Promise<Date | null> {
  try {
    const { data: session } = await supabaseAdmin
      .from('sessions')
      .select('expires_at')
      .eq('token', token)
      .single();

    return session ? new Date(session.expires_at) : null;
  } catch {
    return null;
  }
}
