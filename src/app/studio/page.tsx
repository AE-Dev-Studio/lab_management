"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Sparkles } from "lucide-react";
import Link from "next/link";
import { ReportStudio } from "@/components/report-studio";
import { getTemplateById } from "@/lib/templates";
import { useSetAtom } from "jotai";
import { rowsAtom } from "@/lib/report-atoms";
import { buildRowId } from "@/lib/report-builder";

export default function StudioPage() {
  const searchParams = useSearchParams();
  const templateId = searchParams.get("template");
  const setRows = useSetAtom(rowsAtom);
  const [templateInfo, setTemplateInfo] = useState<{
    name: string;
    category: string;
  } | null>(null);

  useEffect(() => {
    if (templateId) {
      const template = getTemplateById(templateId);
      if (template) {
        setTemplateInfo({
          name: template.name,
          category: template.category,
        });

        // Load template data into the studio
        const templateRows = template.defaultRows.map((row, index) => ({
          id: buildRowId(),
          parameter: row.parameter,
          result: "",
          unit: row.unit,
          referenceRange: row.referenceRange,
          flag: "Normal",
          method: row.method,
        }));

        setRows(templateRows);
      }
    }
  }, [templateId, setRows]);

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
                <p className="flex items-center gap-2 text-sm text-slate-500">
                  <Sparkles className="h-3.5 w-3.5 text-blue-500" />
                  Using template: {templateInfo.name}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/dashboard/templates"
              className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Change Template
            </Link>
          </div>
        </div>
      </header>

      {/* Studio Content */}
      <div className="p-6">
        <ReportStudio />
      </div>
    </div>
  );
}
