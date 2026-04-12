"use client";

import {
  FileText,
  Search,
  Calendar,
  Filter,
  Download,
  MoreHorizontal,
  Plus,
} from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/dashboard/dashboard-layout";

export default function RecordsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("all");
  const hasRecords = false; // Will be connected to DB later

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
            href="/studio"
            className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            New Report
          </Link>
        </div>

        {/* Empty State */}
        {!hasRecords && (
          <div className="rounded-[28px] border border-slate-200 bg-white p-16">
            <div className="flex flex-col items-center text-center">
              {/* Illustration */}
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
                <Link
                  href="/studio"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  Create Custom Report
                </Link>
              </div>

              {/* Feature Preview */}
              <div className="mt-12 grid gap-6 sm:grid-cols-3">
                <FeatureCard
                  icon={<Search className="h-5 w-5" />}
                  title="Search & Filter"
                  description="Quickly find reports by patient name, date, or test type"
                />
                <FeatureCard
                  icon={<Download className="h-5 w-5" />}
                  title="Export Reports"
                  description="Download reports as PDF or share via email"
                />
                <FeatureCard
                  icon={<Calendar className="h-5 w-5" />}
                  title="Track History"
                  description="View complete history of all generated reports"
                />
              </div>
            </div>
          </div>
        )}

        {/* When records exist - show table structure (hidden for now) */}
        {hasRecords && (
          <>
            {/* Filters */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by patient name or report ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-slate-900 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                />
              </div>

              <div className="flex items-center gap-3">
                <select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none"
                >
                  <option value="all">All Time</option>
                  <option value="today">Today</option>
                  <option value="week">This Week</option>
                  <option value="month">This Month</option>
                </select>

                <button className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                  <Filter className="h-4 w-4" />
                  Filters
                </button>
              </div>
            </div>

            {/* Records Table */}
            <div className="overflow-hidden rounded-[24px] border border-slate-200 bg-white">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                      Report ID
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                      Patient Name
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                      Test Type
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                      Date
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                      Status
                    </th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-slate-700">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {/* Records will be mapped here when DB is connected */}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
        {icon}
      </div>
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      <p className="mt-1 text-xs text-slate-500">{description}</p>
    </div>
  );
}
