export interface Technician {
  id: string;
  email: string;
  password_hash: string;
  name: string;
  role: 'technician' | 'admin';
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Patient {
  id: string;
  patient_id: string;
  patient_name: string;
  age: string | null;
  sex: string | null;
  phone: string | null;
  created_at: string;
  updated_at: string;
}

export interface ReportRow {
  parameter: string;
  result: string;
  unit: string;
  referenceRange: string;
  flag: string;
}

export interface Report {
  id: string;
  patient_id: string;
  patient_name: string;
  technician_id: string;
  template_type: string;
  report_data: {
    rows: ReportRow[];
    collectedAt: string;
    reportedAt: string;
    remarks: string;
  };
  pdf_path: string;
  created_at: string;
  updated_at: string;
}

export interface Session {
  id: string;
  technician_id: string;
  token: string;
  expires_at: string;
  created_at: string;
}

export interface TechnicianWithSession extends Technician {
  session?: Session;
}
