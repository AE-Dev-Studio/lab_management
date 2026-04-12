export interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  testCount: number;
  defaultRows: Array<{
    parameter: string;
    unit: string;
    referenceRange: string;
    method: string;
  }>;
}

export const predefinedTemplates: ReportTemplate[] = [
  {
    id: "hba1c",
    name: "Glycohemoglobin (HbA1C)",
    description: "HbA1C test for diabetes monitoring and diagnosis using NSGP certified method",
    category: "Chemistry",
    testCount: 1,
    defaultRows: [
      { parameter: "Glycohemoglobin (HbA1C)", unit: "%", referenceRange: "Normal/Non-Diabetes Mellitus: <5.7, Pre Diabetes Mellitus: 5.7-6.4, Diabetes Mellitus: >=6.5, Optimal level <7.0", method: "NGSP Certified (DCCT Assay)" },
    ],
  },
  {
    id: "cbc",
    name: "Complete Blood Count (CBC)",
    description: "Full hematology panel including WBC, RBC, hemoglobin, platelets, and differential",
    category: "Hematology",
    testCount: 15,
    defaultRows: [
      { parameter: "WBC", unit: "x10.e 3/Áµl", referenceRange: "4 - 11", method: "Automated" },
      { parameter: "RBC", unit: "x10.e 6/Áµl", referenceRange: "4 - 6", method: "Automated" },
      { parameter: "HGB", unit: "g/dL", referenceRange: "11.5 - 17.5", method: "Cyanmethemoglobin" },
      { parameter: "HCT", unit: "%", referenceRange: "36 - 54", method: "Calculated" },
      { parameter: "MCV", unit: "fL", referenceRange: "76 - 96", method: "Calculated" },
      { parameter: "MCH", unit: "pg", referenceRange: "27 - 33", method: "Calculated" },
      { parameter: "MCHC", unit: "g/dL", referenceRange: "33 - 35", method: "Calculated" },
      { parameter: "PLT", unit: "x10.e 3/Áµl", referenceRange: "150 - 450", method: "Impedance" },
      { parameter: "MPV", unit: "fL", referenceRange: "7.2 - 11", method: "Calculated" },
      { parameter: "%NEUT", unit: "%", referenceRange: "40 - 75", method: "Flow cytometry" },
      { parameter: "%LYMP", unit: "%", referenceRange: "20 - 45", method: "Flow cytometry" },
      { parameter: "%MONO", unit: "%", referenceRange: "2 - 10", method: "Flow cytometry" },
      { parameter: "%EOS", unit: "%", referenceRange: "0 - 6", method: "Flow cytometry" },
    ],
  },
  {
    id: "coagulation",
    name: "Coagulation Profile",
    description: "Coagulation studies including PT and APTT with patient and control values",
    category: "Hematology",
    testCount: 4,
    defaultRows: [
      { parameter: "PT Patient", unit: "Seconds", referenceRange: "11 - 14", method: "Optical" },
      { parameter: "PT Control", unit: "Seconds", referenceRange: "11 - 14", method: "Optical" },
      { parameter: "INR (Calculated Value)", unit: "ratio", referenceRange: "0.8 - 1.2", method: "Calculated" },
      { parameter: "APTT Patient", unit: "Seconds", referenceRange: "25 - 35", method: "Optical" },
      { parameter: "APTT Control", unit: "Seconds", referenceRange: "25 - 35", method: "Optical" },
    ],
  },
  {
    id: "antihiv",
    name: "Anti HIV",
    description: "HIV screening test for p24 antigen and antibodies using ECLIA method",
    category: "Serology",
    testCount: 1,
    defaultRows: [
      { parameter: "Anti HIV", unit: "Result", referenceRange: "Cutoff rate: 1.00, Patient Rate: <1.00", method: "ECLIA (Cobas 6000)" },
    ],
  },
  {
    id: "hbsag",
    name: "HBsAg (Hepatitis B)",
    description: "Hepatitis B surface antigen detection for screening and diagnosis",
    category: "Serology",
    testCount: 1,
    defaultRows: [
      { parameter: "HBs AG", unit: "Result", referenceRange: "Cutoff rate: 1.00, Patient Rate: <1.00", method: "ECLIA (Cobas 6000)" },
    ],
  },
  {
    id: "antihcv",
    name: "Anti HCV (Hepatitis C)",
    description: "Hepatitis C antibody screening using chemiluminescent immunoassay",
    category: "Serology",
    testCount: 1,
    defaultRows: [
      { parameter: "Anti HCV", unit: "Result", referenceRange: "Cutoff rate: 1.00, Patient Rate: <1.00", method: "ECLIA (Cobas 6000)" },
    ],
  },
  {
    id: "liver",
    name: "Liver Function Test",
    description: "Comprehensive liver enzyme and protein assessment",
    category: "Biochemistry",
    testCount: 10,
    defaultRows: [
      { parameter: "Total Bilirubin", unit: "mg/dL", referenceRange: "0.1 - 1.2", method: "Diazo" },
      { parameter: "Direct Bilirubin", unit: "mg/dL", referenceRange: "0 - 0.3", method: "Diazo" },
      { parameter: "Indirect Bilirubin", unit: "mg/dL", referenceRange: "0.1 - 0.9", method: "Calculated" },
      { parameter: "SGOT (AST)", unit: "U/L", referenceRange: "0 - 40", method: "Kinetic" },
      { parameter: "SGPT (ALT)", unit: "U/L", referenceRange: "0 - 41", method: "Kinetic" },
      { parameter: "Alkaline Phosphatase", unit: "U/L", referenceRange: "44 - 147", method: "Kinetic" },
      { parameter: "Total Protein", unit: "g/dL", referenceRange: "6.4 - 8.3", method: "Biuret" },
      { parameter: "Albumin", unit: "g/dL", referenceRange: "3.5 - 5.0", method: "Bromocresol green" },
      { parameter: "Globulin", unit: "g/dL", referenceRange: "2.3 - 3.5", method: "Calculated" },
      { parameter: "A/G Ratio", unit: "ratio", referenceRange: "1.0 - 2.2", method: "Calculated" },
    ],
  },
  {
    id: "kidney",
    name: "Kidney Function Test",
    description: "Renal function markers and electrolyte balance",
    category: "Biochemistry",
    testCount: 8,
    defaultRows: [
      { parameter: "Urea", unit: "mg/dL", referenceRange: "17 - 43", method: "Urease" },
      { parameter: "Creatinine", unit: "mg/dL", referenceRange: "0.6 - 1.2", method: "Jaffe" },
      { parameter: "BUN", unit: "mg/dL", referenceRange: "7 - 20", method: "Urease" },
      { parameter: "Uric Acid", unit: "mg/dL", referenceRange: "3.5 - 7.2", method: "Uricase" },
      { parameter: "eGFR", unit: "mL/min", referenceRange: "> 90", method: "Calculated" },
      { parameter: "Sodium", unit: "mEq/L", referenceRange: "136 - 145", method: "ISE" },
      { parameter: "Potassium", unit: "mEq/L", referenceRange: "3.5 - 5.1", method: "ISE" },
      { parameter: "Chloride", unit: "mEq/L", referenceRange: "98 - 106", method: "ISE" },
    ],
  },
  {
    id: "lipid",
    name: "Lipid Profile",
    description: "Complete lipid panel for cardiovascular risk assessment",
    category: "Biochemistry",
    testCount: 6,
    defaultRows: [
      { parameter: "Total Cholesterol", unit: "mg/dL", referenceRange: "< 200", method: "Enzymatic" },
      { parameter: "Triglycerides", unit: "mg/dL", referenceRange: "< 150", method: "Enzymatic" },
      { parameter: "HDL Cholesterol", unit: "mg/dL", referenceRange: "> 40", method: "Direct" },
      { parameter: "LDL Cholesterol", unit: "mg/dL", referenceRange: "< 100", method: "Calculated" },
      { parameter: "VLDL Cholesterol", unit: "mg/dL", referenceRange: "< 30", method: "Calculated" },
      { parameter: "Total Cholesterol/HDL Ratio", unit: "ratio", referenceRange: "< 3.5", method: "Calculated" },
    ],
  },
  {
    id: "thyroid",
    name: "Thyroid Profile",
    description: "Complete thyroid hormone assessment panel",
    category: "Endocrinology",
    testCount: 5,
    defaultRows: [
      { parameter: "TSH", unit: "uIU/mL", referenceRange: "0.4 - 4.0", method: "CLIA" },
      { parameter: "T3 (Total)", unit: "ng/dL", referenceRange: "80 - 200", method: "CLIA" },
      { parameter: "T4 (Total)", unit: "ug/dL", referenceRange: "5.1 - 14.1", method: "CLIA" },
      { parameter: "T3 (Free)", unit: "pg/mL", referenceRange: "2.3 - 4.2", method: "CLIA" },
      { parameter: "T4 (Free)", unit: "ng/dL", referenceRange: "0.8 - 1.8", method: "CLIA" },
    ],
  },
];

export function getTemplateById(id: string): ReportTemplate | undefined {
  return predefinedTemplates.find((template) => template.id === id);
}
