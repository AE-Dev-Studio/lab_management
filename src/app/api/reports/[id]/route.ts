import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";

const REPORTS_BUCKET = "reports";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

export async function DELETE(request: Request, context: RouteContext) {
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

    const { id } = await context.params;
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Report ID is required" },
        { status: 400 }
      );
    }

    const { data: report, error: fetchError } = await supabaseAdmin
      .from("reports")
      .select("id, technician_id, pdf_path")
      .eq("id", id)
      .single();

    if (fetchError || !report) {
      return NextResponse.json(
        { success: false, error: "Report not found" },
        { status: 404 }
      );
    }

    if (report.technician_id !== user.id && user.role !== "admin") {
      return NextResponse.json(
        { success: false, error: "Forbidden" },
        { status: 403 }
      );
    }

    if (report.pdf_path) {
      const { error: storageError } = await supabaseAdmin.storage
        .from(REPORTS_BUCKET)
        .remove([report.pdf_path]);

      if (storageError) {
        console.error("Storage delete error:", storageError);
      }
    }

    const { error: deleteError } = await supabaseAdmin
      .from("reports")
      .delete()
      .eq("id", id);

    if (deleteError) {
      throw deleteError;
    }

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error("Delete report API error:", error);
    const message = error instanceof Error ? error.message : "Failed to delete report";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
