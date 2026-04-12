"use client";

import { useEffect, useState } from "react";
import { Plus, FileText, ArrowRight } from "lucide-react";
import Link from "next/link";
import { DashboardLayout } from "@/components/dashboard/dashboard-layout";
import { predefinedTemplates } from "@/lib/templates";
import { TemplateCard } from "@/components/dashboard/template-card";
import { getAllReports } from "@/lib/reports";
import { Report } from "@/lib/database.types";
import { verifyToken } from "@/lib/auth";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
  const router = useRouter();
  const recentTemplates = predefinedTemplates.slice(0, 3);
  const [recentReports, setRecentReports] = useState<Report[]>([]);
  const [isLoadingReports, setIsLoadingReports] = useState(true);

  useEffect(() => {
    const loadRecentReports = async () => {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("session_token="))
        ?.split("=")[1];

      if (!token) {
        setIsLoadingReports(false);
        return;
      }

      const user = await verifyToken(token);
      if (!user) {
        router.push("/login");
        return;
      }

      // Get recent reports from ALL users
      const result = await getAllReports({ limit: 5 });
      if (result.success && result.reports) {
        setRecentReports(result.reports);
      }

      setIsLoadingReports(false);
    };

    loadRecentReports();
  }, [router]);

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  const getTemplateDisplayName = (templateType: string) =>
    templateType.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-6 lg:space-y-8">
        {/* Welcome Section */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">
              Welcome back
            </h1>
            <p className="mt-2 text-sm lg:text-base text-slate-500">
              Manage your lab reports and templates from one place
            </p>
          </div>
          <Link
            href="/dashboard/templates"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-blue-600 px-4 lg:px-6 py-2.5 lg:py-3 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            <Plus className="h-4 w-4 lg:h-5 lg:w-5" />
            <span className="hidden sm:inline">Create New Report</span>
            <span className="sm:hidden">New Report</span>
          </Link>
        </div>

        {/* Quick Actions */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Recent Reports */}
          <div className="lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg lg:text-xl font-semibold text-slate-900">Recent Reports</h2>
              <Link
                href="/dashboard/records"
                className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
              >
                View All
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {isLoadingReports ? (
              <div className="rounded-[20px] lg:rounded-[24px] border border-slate-200 bg-white p-6 lg:p-8">
                <p className="text-sm text-slate-500">Loading recent reports...</p>
              </div>
            ) : recentReports.length > 0 ? (
              <div className="overflow-hidden rounded-[20px] lg:rounded-[24px] border border-slate-200 bg-white">
                <table className="w-full">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase">Patient</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase">Type</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase">Date</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-slate-700 uppercase">PDF</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {recentReports.map((report) => (
                      <tr key={report.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3">
                          <p className="text-sm font-medium text-slate-900">{report.patient_name}</p>
                          <p className="text-xs text-slate-500">ID: {report.patient_id}</p>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-700">
                          {getTemplateDisplayName(report.template_type)}
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-600">{formatDate(report.created_at)}</td>
                        <td className="px-4 py-3 text-right">
                          <a
                            href={`${supabaseUrl}/storage/v1/object/public/reports/${report.pdf_path}`}
                            target="_blank"
                            className="text-sm font-medium text-blue-600 hover:text-blue-700"
                          >
                            Open
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="rounded-[20px] lg:rounded-[24px] border border-slate-200 bg-white p-6 lg:p-12">
                <div className="flex flex-col items-center text-center">
                  <div className="mb-4 flex h-14 w-14 lg:h-16 lg:w-16 items-center justify-center rounded-full bg-slate-100">
                    <FileText className="h-6 w-6 lg:h-8 lg:w-8 text-slate-400" />
                  </div>
                  <h3 className="text-base lg:text-lg font-semibold text-slate-900">No reports yet</h3>
                  <p className="mt-2 text-sm text-slate-500 max-w-sm">
                    Start creating reports using our predefined templates. Your recent reports will appear here.
                  </p>
                  <Link
                    href="/dashboard/templates"
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 lg:px-6 py-2.5 lg:py-3 text-sm font-medium text-white transition hover:bg-slate-800"
                  >
                    Browse Templates
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Quick Templates */}
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg lg:text-xl font-semibold text-slate-900">Quick Start</h2>
              <Link
                href="/dashboard/templates"
                className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
              >
                All
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="space-y-3 lg:space-y-4">
              {recentTemplates.map((template) => (
                <Link
                  key={template.id}
                  href={`/studio?template=${template.id}`}
                  className="flex items-center gap-3 lg:gap-4 rounded-xl lg:rounded-2xl border border-slate-200 bg-white p-3 lg:p-4 transition hover:border-blue-200 hover:shadow-md"
                >
                  <div className="flex h-10 w-10 lg:h-12 lg:w-12 shrink-0 items-center justify-center rounded-lg lg:rounded-xl bg-blue-50 text-blue-600">
                    <FileText className="h-5 w-5 lg:h-6 lg:w-6" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="truncate text-sm lg:text-base font-medium text-slate-900">
                      {template.name}
                    </h4>
                    <p className="mt-0.5 text-xs lg:text-xs text-slate-500">
                      {template.testCount} tests • {template.category}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 lg:h-5 lg:w-5 shrink-0 text-slate-400" />
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Popular Templates */}
        <div>
          <div className="mb-4 lg:mb-6 flex items-center justify-between">
            <h2 className="text-lg lg:text-xl font-semibold text-slate-900">Popular Templates</h2>
            <Link
              href="/dashboard/templates"
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 lg:px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <span className="hidden sm:inline">View All Templates</span>
              <span className="sm:hidden">View All</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 lg:gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {predefinedTemplates.slice(0, 3).map((template) => (
              <TemplateCard
                key={template.id}
                id={template.id}
                name={template.name}
                description={template.description}
                category={template.category}
                testCount={template.testCount}
              />
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
