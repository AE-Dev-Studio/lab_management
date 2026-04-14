"use client";

import { useState, useEffect } from "react";
import { ArrowLeft, Save, Loader2, CheckCircle, User } from "lucide-react";
import Link from "next/link";
import { ReportStudio } from "@/components/report-studio";
import { getTemplateById } from "@/lib/templates";
import { useSetAtom, useAtomValue, useAtom } from "jotai";
import { rowsAtom, patientAtom, studioStateAtom, columnsAtom } from "@/lib/report-atoms";
import { buildRowId } from "@/lib/report-builder";
import { pdf } from "@react-pdf/renderer";
import { BloodTestReportPdf } from "@/lib/report-pdf";
import { reportLogoSrc } from "@/lib/report-logo";

interface ReportStudioEnhancedProps {
  patientData: {
    patientId: string;
    patientName: string;
    age: string;
    sex: string;
    phone: string;
  };
  templateId: string;
}

export function ReportStudioEnhanced({ patientData, templateId }: ReportStudioEnhancedProps) {
  const setRows = useSetAtom(rowsAtom);
  const [columns, setColumns] = useAtom(columnsAtom);
  const [patient, setPatient] = useAtom(patientAtom);
  const reportState = useAtomValue(studioStateAtom);

  const [templateInfo, setTemplateInfo] = useState<{
    name: string;
    category: string;
    id: string;
  } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState("");

  // Load template and set patient data
  useEffect(() => {
    // Load template
    const template = getTemplateById(templateId);
    if (template) {
      setTemplateInfo({
        name: template.name,
        category: template.category,
        id: template.id,
      });

      // Load template rows
      const templateRows = template.defaultRows.map((row) => ({
        id: buildRowId(),
        parameter: row.parameter,
        result: "",
        unit: row.unit,
        referenceRange: row.referenceRange,
        method: row.method,
      }));

      setRows(templateRows);

      // Hide method column for CBC template
      if (template.hideColumns?.includes("method")) {
        setColumns(columns.map(col => 
          col.field === "method" ? { ...col, enabled: false } : col
        ));
      }
    }

    // Set patient data from modal
    setPatient({
      patientId: patientData.patientId,
      patientName: patientData.patientName,
      age: patientData.age,
      sex: patientData.sex,
      referredBy: "",
      sampleType: "",
    });
  }, [templateId, patientData, setRows, setPatient]);

  const handleSaveReport = async () => {
    if (!templateInfo) {
      setError("Template not loaded");
      return;
    }

    setIsSaving(true);
    setError("");

    try {
      console.log("Saving report for patient:", patient);

      // Generate PDF
      const absoluteLogoSrc = `${window.location.origin}${reportLogoSrc}`;
      const pdfBlob = await pdf(
        <BloodTestReportPdf report={reportState} logoSrc={absoluteLogoSrc} />
      ).toBlob();

      console.log("PDF generated, uploading...");

      const fileName = `report-${Date.now()}-${patient.patientId}.pdf`;
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("session_token="))
        ?.split("=")[1];

      if (!token) {
        throw new Error("Session expired. Please log in again.");
      }

      const formData = new FormData();
      formData.append("pdf", pdfBlob, fileName);
      formData.append("fileName", fileName);
      formData.append("patientId", patient.patientId);
      formData.append("patientName", patient.patientName);
      formData.append("age", patient.age);
      formData.append("sex", patient.sex);
      formData.append("phone", patientData.phone);
      formData.append("templateType", templateInfo.id);
      formData.append(
        "reportData",
        JSON.stringify({
          rows: reportState.rows.map((row) => ({
            parameter: row.parameter,
            result: row.result,
            unit: row.unit,
            referenceRange: row.referenceRange,
            flag: row.flag,
          })),
          collectedAt: reportState.report.collectedAt,
          reportedAt: reportState.report.reportedAt,
          remarks: reportState.signatory.remarks,
        })
      );

      const response = await fetch("/api/reports/save", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const saveResult = await response.json();
      if (!response.ok || !saveResult.success) {
        throw new Error(saveResult.error || "Failed to save report");
      }

      console.log("Report saved successfully!");
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: unknown) {
      console.error("Save error:", err);
      const message = err instanceof Error ? err.message : "Failed to save report";
      setError(message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Studio Header */}
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white px-6 py-4">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/dashboard"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:bg-slate-50"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-lg font-semibold text-slate-900">
                Report Studio
              </h1>
              {templateInfo && (
                <p className="text-sm text-slate-500">
                  Template: {templateInfo.name}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Patient Info Display */}
            <div className="hidden md:flex items-center gap-4 px-4 py-2 bg-slate-50 rounded-full">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-slate-500" />
                <span className="text-sm font-medium text-slate-900">{patient.patientName}</span>
              </div>
              <span className="text-slate-300">|</span>
              <span className="text-sm text-slate-600">ID: {patient.patientId}</span>
            </div>

            <Link
              href="/dashboard/templates"
              className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Change Template
            </Link>
            
            <button
              onClick={handleSaveReport}
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : saveSuccess ? (
                <>
                  <CheckCircle className="h-4 w-4" />
                  Saved!
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Report
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Error Banner */}
      {error && (
        <div className="bg-red-50 border-b border-red-200 px-6 py-3">
          <div className="mx-auto max-w-[1600px]">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      )}

      {/* Success Banner */}
      {saveSuccess && (
        <div className="bg-green-50 border-b border-green-200 px-6 py-3">
          <div className="mx-auto max-w-[1600px]">
            <p className="text-sm text-green-700 flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              Report saved successfully!
            </p>
          </div>
        </div>
      )}

      {/* Studio Content */}
      <div className="p-6">
        <ReportStudio />
      </div>
    </div>
  );
}
