import { supabase, supabaseAdmin } from './supabase';
import { Report, ReportRow } from './database.types';

export interface CreateReportData {
  patientId: string;
  patientName: string;
  technicianId: string;
  templateType: string;
  reportData: {
    rows: ReportRow[];
    collectedAt: string;
    reportedAt: string;
    remarks: string;
  };
  pdfPath: string;
}

// Create a new report
export async function createReport(
  data: CreateReportData
): Promise<{ success: boolean; report?: Report; error?: string }> {
  try {
    const { data: report, error } = await supabaseAdmin
      .from('reports')
      .insert({
        patient_id: data.patientId,
        patient_name: data.patientName,
        technician_id: data.technicianId,
        template_type: data.templateType,
        report_data: data.reportData,
        pdf_path: data.pdfPath,
      })
      .select()
      .single();

    if (error) throw error;

    return { success: true, report };
  } catch (error: any) {
    console.error('Create report error:', error);
    return { success: false, error: error.message };
  }
}

// Get report by ID
export async function getReportById(
  reportId: string
): Promise<{ success: boolean; report?: Report; error?: string }> {
  try {
    const { data, error } = await supabaseAdmin
      .from('reports')
      .select('*')
      .eq('id', reportId)
      .single();

    if (error) throw error;

    return { success: true, report: data };
  } catch (error: any) {
    console.error('Get report error:', error);
    return { success: false, error: error.message };
  }
}

// Get ALL reports (for admin)
export async function getAllReports(
  options?: {
    search?: string;
    templateType?: string;
    startDate?: string;
    endDate?: string;
    limit?: number;
    offset?: number;
  }
): Promise<{ success: boolean; reports?: Report[]; count?: number; error?: string }> {
  try {
    let query = supabaseAdmin
      .from('reports')
      .select('*', { count: 'exact' });

    // Apply filters
    if (options?.search) {
      query = query.or(
        `patient_id.ilike.%${options.search}%,patient_name.ilike.%${options.search}%,template_type.ilike.%${options.search}%`
      );
    }

    if (options?.templateType) {
      query = query.eq('template_type', options.templateType);
    }

    if (options?.startDate) {
      query = query.gte('created_at', options.startDate);
    }

    if (options?.endDate) {
      query = query.lte('created_at', options.endDate);
    }

    // Apply pagination
    query = query
      .order('created_at', { ascending: false })
      .range(
        options?.offset || 0,
        (options?.offset || 0) + (options?.limit || 50) - 1
      );

    const { data, error, count } = await query;

    if (error) throw error;

    return { success: true, reports: data || [], count: count || 0 };
  } catch (error: any) {
    console.error('Get all reports error:', error);
    return { success: false, error: error.message };
  }
}

// Get reports by technician
export async function getReportsByTechnician(
  technicianId: string,
  options?: {
    search?: string;
    templateType?: string;
    startDate?: string;
    endDate?: string;
    limit?: number;
    offset?: number;
  }
): Promise<{ success: boolean; reports?: Report[]; count?: number; error?: string }> {
  try {
    let query = supabaseAdmin
      .from('reports')
      .select('*', { count: 'exact' })
      .eq('technician_id', technicianId);

    // Apply filters
    if (options?.search) {
      query = query.or(
        `patient_id.ilike.%${options.search}%,patient_name.ilike.%${options.search}%,template_type.ilike.%${options.search}%`
      );
    }

    if (options?.templateType) {
      query = query.eq('template_type', options.templateType);
    }

    if (options?.startDate) {
      query = query.gte('created_at', options.startDate);
    }

    if (options?.endDate) {
      query = query.lte('created_at', options.endDate);
    }

    // Apply pagination
    query = query
      .order('created_at', { ascending: false })
      .range(
        options?.offset || 0,
        (options?.offset || 0) + (options?.limit || 50) - 1
      );

    const { data, error, count } = await query;

    if (error) throw error;

    return { success: true, reports: data || [], count: count || 0 };
  } catch (error: any) {
    console.error('Get reports error:', error);
    return { success: false, error: error.message };
  }
}

// Get reports by patient
export async function getReportsByPatient(
  patientId: string,
  technicianId?: string
): Promise<{ success: boolean; reports?: Report[]; error?: string }> {
  try {
    let query = supabaseAdmin
      .from('reports')
      .select('*')
      .eq('patient_id', patientId)
      .order('created_at', { ascending: false });

    if (technicianId) {
      query = query.eq('technician_id', technicianId);
    }

    const { data, error } = await query;

    if (error) throw error;

    return { success: true, reports: data || [] };
  } catch (error: any) {
    console.error('Get reports by patient error:', error);
    return { success: false, error: error.message };
  }
}

// Get recent reports
export async function getRecentReports(
  technicianId: string,
  limit: number = 5
): Promise<{ success: boolean; reports?: Report[]; error?: string }> {
  try {
    const { data, error } = await supabaseAdmin
      .from('reports')
      .select('*')
      .eq('technician_id', technicianId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;

    return { success: true, reports: data || [] };
  } catch (error: any) {
    console.error('Get recent reports error:', error);
    return { success: false, error: error.message };
  }
}

// Get report statistics
export async function getReportStats(
  technicianId: string
): Promise<{
  success: boolean;
  stats?: {
    total: number;
    thisWeek: number;
    thisMonth: number;
    byTemplate: Record<string, number>;
  };
  error?: string;
}> {
  try {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();

    // Get all reports for this technician
    const { data: allReports, error } = await supabaseAdmin
      .from('reports')
      .select('created_at, template_type')
      .eq('technician_id', technicianId);

    if (error) throw error;

    const reports = allReports || [];

    // Calculate stats
    const total = reports.length;
    const thisWeek = reports.filter((r) => new Date(r.created_at) >= new Date(weekAgo)).length;
    const thisMonth = reports.filter((r) => new Date(r.created_at) >= new Date(monthAgo)).length;

    // Count by template type
    const byTemplate: Record<string, number> = {};
    reports.forEach((r) => {
      byTemplate[r.template_type] = (byTemplate[r.template_type] || 0) + 1;
    });

    return {
      success: true,
      stats: {
        total,
        thisWeek,
        thisMonth,
        byTemplate,
      },
    };
  } catch (error: any) {
    console.error('Get report stats error:', error);
    return { success: false, error: error.message };
  }
}
