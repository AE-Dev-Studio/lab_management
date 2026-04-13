"use client";

import {
  FileText,
  Search,
  Calendar,
  Download,
  Plus,
  Loader2,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/dashboard/dashboard-layout";
import { getReportsByTechnician, getAllReports } from "@/lib/reports";
import { Report } from "@/lib/database.types";
import { verifyToken } from "@/lib/auth";
import { useRouter } from "next/navigation";

const ITEMS_PER_PAGE = 10;

export default function RecordsPage() {
  const router = useRouter();
  const [reports, setReports] = useState<Report[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("all");
  const [templateFilter, setTemplateFilter] = useState("all");
  const [userId, setUserId] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<string>("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Check auth and get user info
  useEffect(() => {
    const checkAuth = async () => {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("session_token="))
        ?.split("=")[1];

      if (!token) {
        router.push("/login");
        return;
      }

      const user = await verifyToken(token);
      if (!user) {
        router.push("/login");
        return;
      }

      setUserId(user.id);
      setUserRole(user.role);
    };

    checkAuth();
  }, [router]);

  // Fetch reports - ALL users see ALL reports
  const fetchReports = useCallback(async () => {
    setIsLoading(true);
    
    let startDate: string | undefined;
    let endDate: string | undefined;

    const now = new Date();
    if (dateFilter === "today") {
      startDate = new Date(now.setHours(0, 0, 0, 0)).toISOString();
      endDate = new Date().toISOString();
    } else if (dateFilter === "week") {
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
    } else if (dateFilter === "month") {
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
    }

    // ALL users (admin and technicians) see ALL reports
    const result = await getAllReports({
      search: searchQuery,
      templateType: templateFilter === "all" ? undefined : templateFilter,
      startDate,
      endDate,
      limit: ITEMS_PER_PAGE,
      offset: (currentPage - 1) * ITEMS_PER_PAGE,
    });

    if (result.success && result.reports) {
      setReports(result.reports);
      setTotalCount(result.count || 0);
    }

    setIsLoading(false);
  }, [currentPage, dateFilter, searchQuery, templateFilter]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  // Template types for filter
  const templateTypes = [
    { id: "all", name: "All Types" },
    { id: "hba1c", name: "Glycohemoglobin (HbA1C)" },
    { id: "cbc", name: "Complete Blood Count" },
    { id: "coagulation", name: "Coagulation Profile" },
    { id: "antihiv", name: "Anti HIV" },
    { id: "hbsag", name: "HBsAg (Hepatitis B)" },
    { id: "antihcv", name: "Anti HCV (Hepatitis C)" },
    { id: "liver", name: "Liver Function Test" },
    { id: "kidney", name: "Kidney Function Test" },
    { id: "lipid", name: "Lipid Profile" },
    { id: "thyroid", name: "Thyroid Profile" },
  ];

  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getTemplateDisplayName = (templateType: string) => {
    return templateType
      .replace(/-/g, " ")
      .replace(/\b\w/g, (l) => l.toUpperCase());
  };

  const handleDeleteReport = async (reportId: string) => {
    const token = document.cookie
      .split("; ")
      .find((row) => row.startsWith("session_token="))
      ?.split("=")[1];

    if (!token) {
      router.push("/login");
      return;
    }

    const confirmed = window.confirm(
      "Delete this report? This will also delete the PDF from storage."
    );
    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(reportId);
      const response = await fetch(`/api/reports/${reportId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to delete report");
      }

      setReports((prev) => prev.filter((r) => r.id !== reportId));
      setTotalCount((prev) => Math.max(0, prev - 1));
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to delete report";
      window.alert(message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Report Records</h1>
            <p className="mt-2 text-slate-500">
              View and manage all generated lab reports
            </p>
          </div>
          <Link
            href="/dashboard/templates"
            className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            New Report
          </Link>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by patient ID, name, or test type..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-slate-900 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
            />
          </div>

          <div className="flex items-center gap-3">
            <select
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none"
            >
              <option value="all">All Time</option>
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
            </select>

            <select
              value={templateFilter}
              onChange={(e) => {
                setTemplateFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none"
            >
              {templateTypes.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Results Count */}
        <div className="text-sm text-slate-500">
          Showing {reports.length} of {totalCount} reports
        </div>

        {/* Records Table - Responsive */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          </div>
        ) : reports.length > 0 ? (
          <div className="overflow-hidden rounded-[24px] border border-slate-200 bg-white">
            <div className="overflow-x-auto -mx-4 sm:mx-0">
              <div className="min-w-[800px] px-4 sm:px-0">
                <table className="w-full">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs sm:text-sm font-semibold text-slate-700 whitespace-nowrap">
                        Patient
                      </th>
                      <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs sm:text-sm font-semibold text-slate-700 whitespace-nowrap">
                        Test Type
                      </th>
                      <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs sm:text-sm font-semibold text-slate-700 whitespace-nowrap">
                        Date
                      </th>
                      <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs sm:text-sm font-semibold text-slate-700 whitespace-nowrap hidden sm:table-cell">
                        Report ID
                      </th>
                      <th className="px-4 sm:px-6 py-3 sm:py-4 text-right text-xs sm:text-sm font-semibold text-slate-700 whitespace-nowrap">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {reports.map((report) => (
                      <tr key={report.id} className="hover:bg-slate-50">
                        <td className="px-4 sm:px-6 py-3 sm:py-4">
                          <div>
                            <p className="font-medium text-slate-900 text-sm sm:text-base">
                              {report.patient_name}
                            </p>
                            <p className="text-xs sm:text-sm text-slate-500">
                              ID: {report.patient_id}
                            </p>
                          </div>
                        </td>
                        <td className="px-4 sm:px-6 py-3 sm:py-4">
                          <span className="inline-flex items-center rounded-full bg-blue-100 px-2 py-0.5 sm:px-2.5 sm:py-1 text-xs font-medium text-blue-700">
                            {getTemplateDisplayName(report.template_type)}
                          </span>
                        </td>
                        <td className="px-4 sm:px-6 py-3 sm:py-4">
                          <div className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm text-slate-600">
                            <Calendar className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                            <span className="whitespace-nowrap">{formatDate(report.created_at)}</span>
                          </div>
                        </td>
                        <td className="px-4 sm:px-6 py-3 sm:py-4 hidden sm:table-cell">
                          <span className="font-mono text-xs sm:text-sm text-slate-600">
                            {report.id.slice(0, 8)}...
                          </span>
                        </td>
                        <td className="px-4 sm:px-6 py-3 sm:py-4 text-right">
                          <div className="flex items-center justify-end gap-1 sm:gap-2">
                            <a
                              href={`https://mjvjmqnhvbrocvuculck.supabase.co/storage/v1/object/public/reports/${report.pdf_path}`}
                              download
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 sm:px-3 sm:py-1.5 text-xs sm:text-sm text-slate-700 transition hover:bg-slate-50 whitespace-nowrap"
                            >
                              <Download className="h-3 w-3 sm:h-4 sm:w-4" />
                              <span className="hidden sm:inline">PDF</span>
                            </a>
                            <button
                              type="button"
                              onClick={() => handleDeleteReport(report.id)}
                              disabled={deletingId === report.id}
                              className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2 py-1 sm:px-3 sm:py-1.5 text-xs sm:text-sm text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap"
                            >
                              {deletingId === report.id ? (
                                <Loader2 className="h-3 w-3 sm:h-4 sm:w-4 animate-spin" />
                              ) : (
                                <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                              )}
                              <span className="hidden sm:inline">Delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-slate-200 px-6 py-4">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </button>
                <span className="text-sm text-slate-600">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-[28px] border border-slate-200 bg-white p-16">
            <div className="flex flex-col items-center text-center">
              <div className="mb-8 flex h-32 w-32 items-center justify-center rounded-full bg-slate-50">
                <FileText className="h-16 w-16 text-slate-300" />
              </div>

              <h2 className="text-2xl font-bold text-slate-900">
                No reports yet
              </h2>
              <p className="mt-3 max-w-md text-slate-500">
                Your generated reports will appear here. Start by creating a new
                report using one of our predefined templates.
              </p>

              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <Link
                  href="/dashboard/templates"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-blue-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-blue-700"
                >
                  Browse Templates
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
