export const BLOOD_ROW_FIELDS = [
  { value: "parameter", label: "Test name" },
  { value: "result", label: "Result" },
  { value: "unit", label: "Unit" },
  { value: "referenceRange", label: "Reference range" },
  { value: "flag", label: "Flag" },
  { value: "method", label: "Method" },
] as const;

export type BloodRowField = (typeof BLOOD_ROW_FIELDS)[number]["value"];
export type CellAlignment = "left" | "center" | "right";

export type LabProfile = {
  name: string;
  tagline: string;
  addressLine1: string;
  addressLine2: string;
  phone: string;
  email: string;
  website: string;
  registration: string;
};

export type ThemeSettings = {
  primaryColor: string;
  accentColor: string;
};

export type ReportDetails = {
  title: string;
  subtitle: string;
  department: string;
  reportId: string;
  collectedAt: string;
  reportedAt: string;
};

export type PatientDetails = {
  patientName: string;
  patientId: string;
  age: string;
  sex: string;
  referredBy: string;
  sampleType: string;
};

export type ReportColumn = {
  id: string;
  label: string;
  field: BloodRowField;
  width: number;
  align: CellAlignment;
  enabled: boolean;
};

export type BloodTestRow = {
  id: string;
  parameter: string;
  result: string;
  unit: string;
  referenceRange: string;
  flag: string;
  method: string;
};

export type SignatoryDetails = {
  remarks: string;
  reviewedBy: string;
  designation: string;
};

export type ReportBuilderState = {
  lab: LabProfile;
  theme: ThemeSettings;
  report: ReportDetails;
  patient: PatientDetails;
  columns: ReportColumn[];
  rows: BloodTestRow[];
  signatory: SignatoryDetails;
};

export type ReportPageChunk = {
  id: string;
  rows: BloodTestRow[];
  showSummary: boolean;
  pageNumber: number;
  totalPages: number;
};

const baseRows: BloodTestRow[] = [
  {
    id: "row-hb",
    parameter: "Hemoglobin",
    result: "13.8",
    unit: "g/dL",
    referenceRange: "12.0 - 15.5",
    flag: "Normal",
    method: "Photometry",
  },
  {
    id: "row-wbc",
    parameter: "Total WBC Count",
    result: "6.2",
    unit: "x10^3/uL",
    referenceRange: "4.0 - 11.0",
    flag: "Normal",
    method: "Flow cytometry",
  },
  {
    id: "row-plt",
    parameter: "Platelet Count",
    result: "248",
    unit: "x10^3/uL",
    referenceRange: "150 - 450",
    flag: "Normal",
    method: "Impedance",
  },
  {
    id: "row-glu",
    parameter: "Glucose (Fasting)",
    result: "118",
    unit: "mg/dL",
    referenceRange: "70 - 99",
    flag: "High",
    method: "Hexokinase",
  },
  {
    id: "row-chol",
    parameter: "Total Cholesterol",
    result: "186",
    unit: "mg/dL",
    referenceRange: "< 200",
    flag: "Normal",
    method: "Enzymatic",
  },
  {
    id: "row-vitd",
    parameter: "Vitamin D (25-OH)",
    result: "24",
    unit: "ng/mL",
    referenceRange: "30 - 100",
    flag: "Low",
    method: "CLIA",
  },
];

const baseColumns: ReportColumn[] = [
  {
    id: "col-parameter",
    label: "Investigation",
    field: "parameter",
    width: 26,
    align: "left",
    enabled: true,
  },
  {
    id: "col-result",
    label: "Result",
    field: "result",
    width: 14,
    align: "center",
    enabled: true,
  },
  {
    id: "col-unit",
    label: "Unit",
    field: "unit",
    width: 14,
    align: "center",
    enabled: true,
  },
  {
    id: "col-reference",
    label: "Reference Range",
    field: "referenceRange",
    width: 24,
    align: "center",
    enabled: true,
  },
  {
    id: "col-flag",
    label: "Flag",
    field: "flag",
    width: 10,
    align: "center",
    enabled: true,
  },
  {
    id: "col-method",
    label: "Method",
    field: "method",
    width: 12,
    align: "center",
    enabled: true,
  },
];

export function createDefaultStudioState(): ReportBuilderState {
  return {
    lab: {
      name: "Dr Noor Medical and Research Laboratory",
      tagline: "",
      addressLine1: "24 Health Avenue, Green Valley",
      addressLine2: "San Diego, California 92103",
      phone: "+1 (555) 210-1440",
      email: "care@apexdiagnostics.example",
      website: "www.apexdiagnostics.example",
      registration: "CLIA ID: 05D19824",
    },
    theme: {
      primaryColor: "#2563eb",
      accentColor: "#000000",
    },
    report: {
      title: "Comprehensive Blood Test Report",
      subtitle: "CBC + Biochemistry screening panel",
      department: "Hematology / Biochemistry",
      reportId: "BLD-2026-0410",
      collectedAt: "2026-04-10 08:30 AM",
      reportedAt: "2026-04-10 12:15 PM",
    },
    patient: {
      patientName: "Jordan Smith",
      patientId: "PT-28471",
      age: "32 Years",
      sex: "Female",
      referredBy: "Dr. Steven Clark",
      sampleType: "Whole Blood / Serum",
    },
    columns: baseColumns.map((column) => ({ ...column })),
    rows: baseRows.map((row) => ({ ...row })),
    signatory: {
      remarks:
        "Interpretation should be correlated with clinical findings. Repeat fasting glucose in 6-8 weeks if clinically indicated.",
      reviewedBy: "Dr Noor Ul Ain",
      designation: "Consultant Pathologist",
    },
  };
}

export function getEnabledColumns(columns: ReportColumn[]) {
  return columns.filter((column) => column.enabled);
}

export function isFlagged(flag: string) {
  return /high|low|critical|alert|abnormal/i.test(flag);
}

export function buildColumnId() {
  return `col-${Math.random().toString(36).slice(2, 9)}`;
}

export function buildRowId() {
  return `row-${Math.random().toString(36).slice(2, 9)}`;
}

export function buildReportPages(rows: BloodTestRow[]): ReportPageChunk[] {
  const summaryInlineLimit = 14;
  const rowsPerDataPage = 20;

  if (rows.length <= summaryInlineLimit) {
    return [
      {
        id: "page-1",
        rows,
        showSummary: true,
        pageNumber: 1,
        totalPages: 1,
      },
    ];
  }

  let totalPages = 2;

  while (rows.length > summaryInlineLimit + (totalPages - 1) * rowsPerDataPage) {
    totalPages += 1;
  }

  const pages: Omit<ReportPageChunk, "pageNumber" | "totalPages">[] = [];
  const summaryRowsCount = summaryInlineLimit;
  const dataRowsCount = rows.length - summaryRowsCount;
  const dataPageCount = totalPages - 1;
  let cursor = 0;

  for (let index = 0; index < dataPageCount; index += 1) {
    const remainingRows = dataRowsCount - cursor;
    const remainingPages = dataPageCount - index;
    const pageSize = Math.min(rowsPerDataPage, Math.ceil(remainingRows / remainingPages));

    pages.push({
      id: `page-${pages.length + 1}`,
      rows: rows.slice(cursor, cursor + pageSize),
      showSummary: false,
    });

    cursor += pageSize;
  }

  pages.push({
    id: `page-${pages.length + 1}`,
    rows: rows.slice(cursor),
    showSummary: true,
  });

  return pages.map((page, index) => ({
    ...page,
    pageNumber: index + 1,
    totalPages: pages.length,
  }));
}
