import { supabaseAdmin } from './supabase';
import bcrypt from 'bcryptjs';
import { Technician } from './database.types';

// Get all technicians (for admin)
export async function getAllTechnicians(): Promise<{ success: boolean; technicians?: Technician[]; error?: string }> {
  try {
    const { data, error } = await supabaseAdmin
      .from('technicians')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return { success: true, technicians: data || [] };
  } catch (error: any) {
    console.error('Get all technicians error:', error);
    return { success: false, error: error.message };
  }
}

// Create new technician (admin only)
export async function createTechnician(
  email: string,
  password: string,
  name: string
): Promise<{ success: boolean; technician?: Technician; error?: string }> {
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
    const { data, error } = await supabaseAdmin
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

    return { success: true, technician: data };
  } catch (error: any) {
    console.error('Create technician error:', error);
    return { success: false, error: error.message };
  }
}

// Delete technician (admin only)
export async function deleteTechnician(
  technicianId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabaseAdmin
      .from('technicians')
      .delete()
      .eq('id', technicianId);

    if (error) throw error;

    return { success: true };
  } catch (error: any) {
    console.error('Delete technician error:', error);
    return { success: false, error: error.message };
  }
}

// Toggle technician active status
export async function toggleTechnicianStatus(
  technicianId: string,
  isActive: boolean
): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabaseAdmin
      .from('technicians')
      .update({ is_active: isActive })
      .eq('id', technicianId);

    if (error) throw error;

    return { success: true };
  } catch (error: any) {
    console.error('Toggle technician status error:', error);
    return { success: false, error: error.message };
  }
}

// Update admin credentials
export async function updateAdminCredentials(
  adminId: string,
  currentPassword: string,
  newEmail?: string,
  newPassword?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    console.log('updateAdminCredentials called with:', { 
      adminId: adminId.substring(0, 8) + '...', 
      currentPasswordLength: currentPassword.length,
      newEmail: newEmail || 'undefined', 
      newPassword: newPassword ? `${newPassword.length} chars` : 'undefined' 
    });
    
    // Get current admin data
    const { data: admin, error: fetchError } = await supabaseAdmin
      .from('technicians')
      .select('*')
      .eq('id', adminId)
      .single();

    if (fetchError || !admin) {
      console.error('Admin fetch error:', fetchError);
      return { success: false, error: 'Admin not found' };
    }

    console.log('Admin found:', { id: admin.id.substring(0, 8) + '...', email: admin.email, hasPasswordHash: !!admin.password_hash });

    // Verify current password
    console.log('Verifying password...');
    const isValid = await bcrypt.compare(currentPassword, admin.password_hash);
    console.log('Password valid:', isValid);
    
    if (!isValid) {
      return { success: false, error: 'Current password is incorrect' };
    }

    // Prepare updates
    const updates: any = {};
    
    if (newEmail && newEmail !== admin.email) {
      // Check if email already exists
      const { data: existing } = await supabaseAdmin
        .from('technicians')
        .select('id')
        .eq('email', newEmail)
        .single();
      
      if (existing) {
        return { success: false, error: 'Email already in use' };
      }
      updates.email = newEmail;
      console.log('Adding email update:', newEmail);
    }

    if (newPassword) {
      const salt = await bcrypt.genSalt(10);
      updates.password_hash = await bcrypt.hash(newPassword, salt);
      console.log('Adding password update (new hash generated)');
    }

    console.log('Updates to apply:', Object.keys(updates));

    // If no updates, return success
    if (Object.keys(updates).length === 0) {
      console.log('No updates to apply');
      return { success: true };
    }

    // Apply updates
    console.log('Applying updates to database...');
    const { error: updateError } = await supabaseAdmin
      .from('technicians')
      .update(updates)
      .eq('id', adminId);

    if (updateError) {
      console.error('Update error:', updateError);
      throw updateError;
    }

    console.log('Update successful');
    return { success: true };
  } catch (error: any) {
    console.error('Update admin credentials error:', error);
    return { success: false, error: error.message };
  }
}
