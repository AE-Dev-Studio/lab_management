import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";

const REPORTS_BUCKET = "reports";

function sanitizePatientId(patientId: string): string {
  return patientId.replace(/[^a-zA-Z0-9-_]/g, "_");
}

export async function POST(request: Request) {
  try {
    const token = request.headers.get("Authorization")?.replace("Bearer ", "");
    if (!token) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const user = await getCurrentUser(token);
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Invalid session" },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const pdfFile = formData.get("pdf");
    const patientId = String(formData.get("patientId") || "");
    const patientName = String(formData.get("patientName") || "");
    const age = String(formData.get("age") || "");
    const sex = String(formData.get("sex") || "");
    const phone = String(formData.get("phone") || "");
    const templateType = String(formData.get("templateType") || "");
    const reportDataRaw = String(formData.get("reportData") || "");

    if (!pdfFile || !(pdfFile instanceof File)) {
      return NextResponse.json(
        { success: false, error: "PDF file is required" },
        { status: 400 }
      );
    }

    if (!patientId || !patientName || !templateType || !reportDataRaw) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    let reportData: unknown;
    try {
      reportData = JSON.parse(reportDataRaw);
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid report data" },
        { status: 400 }
      );
    }

    // Ensure patient exists.
    const { data: existingPatient, error: patientLookupError } = await supabaseAdmin
      .from("patients")
      .select("id")
      .eq("patient_id", patientId)
      .maybeSingle();

    if (patientLookupError) {
      throw patientLookupError;
    }

    if (!existingPatient) {
      const { error: patientInsertError } = await supabaseAdmin
        .from("patients")
        .insert({
          patient_id: patientId,
          patient_name: patientName,
          age,
          sex,
          phone,
        });

      if (patientInsertError) {
        throw patientInsertError;
      }
    }

    const fileName =
      formData.get("fileName")?.toString() ||
      `report-${Date.now()}-${sanitizePatientId(patientId)}.pdf`;

    const { data: uploadData, error: uploadError } = await supabaseAdmin.storage
      .from(REPORTS_BUCKET)
      .upload(fileName, pdfFile, {
        contentType: "application/pdf",
        upsert: true,
      });

    if (uploadError) {
      throw new Error(`Upload failed: ${uploadError.message}`);
    }

    const { data: report, error: reportError } = await supabaseAdmin
      .from("reports")
      .insert({
        patient_id: patientId,
        patient_name: patientName,
        technician_id: user.id,
        template_type: templateType,
        report_data: reportData,
        pdf_path: uploadData.path,
      })
      .select("id, pdf_path")
      .single();

    if (reportError) {
      throw reportError;
    }

    return NextResponse.json({
      success: true,
      reportId: report.id,
      pdfPath: report.pdf_path,
    });
  } catch (error: unknown) {
    console.error("Save report API error:", error);
    const message = error instanceof Error ? error.message : "Failed to save report";
    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 500 }
    );
  }
}
