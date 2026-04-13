import { supabase, supabaseAdmin } from './supabase';
import { Patient } from './database.types';

// Create a new patient
export async function createPatient(
  patientId: string,
  patientName: string,
  age: string = '',
  sex: string = '',
  phone: string = ''
): Promise<{ success: boolean; patient?: Patient; error?: string }> {
  try {
    const { data, error } = await supabaseAdmin
      .from('patients')
      .insert({
        patient_id: patientId,
        patient_name: patientName,
        age,
        sex,
        phone,
      })
      .select()
      .single();

    if (error) throw error;

    return { success: true, patient: data };
  } catch (error: any) {
    console.error('Create patient error:', error);
    return { success: false, error: error.message };
  }
}

// Find patient by ID or name
export async function findPatient(
  searchTerm: string
): Promise<{ success: boolean; patients?: Patient[]; error?: string }> {
  try {
    const { data, error } = await supabaseAdmin
      .from('patients')
      .select('*')
      .or(`patient_id.ilike.%${searchTerm}%,patient_name.ilike.%${searchTerm}%`)
      .limit(10);

    if (error) throw error;

    return { success: true, patients: data || [] };
  } catch (error: any) {
    console.error('Find patient error:', error);
    return { success: false, error: error.message };
  }
}

// Get patient by exact patient ID
export async function getPatientById(
  patientId: string
): Promise<{ success: boolean; patient?: Patient; error?: string }> {
  try {
    const { data, error } = await supabaseAdmin
      .from('patients')
      .select('*')
      .eq('patient_id', patientId)
      .single();

    if (error) {
      // PGRST116 = no rows returned, which is normal when patient doesn't exist
      if (error.code === 'PGRST116') {
        return { success: true, patient: undefined };
      }
      throw error;
    }

    return { success: true, patient: data };
  } catch (error: any) {
    console.error('Get patient error:', error);
    return { success: false, error: error.message };
  }
}

// Get or create patient (used during report generation)
export async function getOrCreatePatient(
  patientId: string,
  patientName: string,
  age: string = '',
  sex: string = '',
  phone: string = ''
): Promise<{ success: boolean; patient?: Patient; error?: string }> {
  try {
    // Try to find existing patient
    const existing = await getPatientById(patientId);
    
    if (existing.success && existing.patient) {
      return { success: true, patient: existing.patient };
    }

    // Create new patient if not found
    return await createPatient(patientId, patientName, age, sex, phone);
  } catch (error: any) {
    console.error('Get or create patient error:', error);
    return { success: false, error: error.message };
  }
}

// Get all patients (for dropdown)
export async function getAllPatients(
  limit: number = 100
): Promise<{ success: boolean; patients?: Patient[]; error?: string }> {
  try {
    const { data, error } = await supabaseAdmin
      .from('patients')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;

    return { success: true, patients: data || [] };
  } catch (error: any) {
    console.error('Get all patients error:', error);
    return { success: false, error: error.message };
  }
}
