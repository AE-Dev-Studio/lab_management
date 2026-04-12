"use client";

import { Plus, Clock, FileText, ArrowRight, TrendingUp } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { DashboardLayout } from "@/components/dashboard/dashboard-layout";
import { predefinedTemplates } from "@/lib/templates";
import { TemplateCard } from "@/components/dashboard/template-card";

export default function DashboardPage() {
  const recentTemplates = predefinedTemplates.slice(0, 3);

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Welcome Section */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Welcome back
            </h1>
            <p className="mt-2 text-slate-500">
              Manage your lab reports and templates from one place
            </p>
          </div>
          <Link
            href="/studio"
            className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            <Plus className="h-5 w-5" />
            Create New Report
          </Link>
        </div>

        {/* Lab Info Card */}
        <div className="overflow-hidden rounded-[28px] bg-gradient-to-r from-blue-600 to-blue-700 p-8 text-white">
          <div className="flex items-center gap-6">
            <div className="relative h-20 w-20 overflow-hidden rounded-2xl bg-white p-2">
              <Image
                src="/logo-removebg-preview.png"
                alt="Lab Logo"
                fill
                className="object-contain p-1"
              />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Dr Noor Medical and Research Laboratory</h2>
              <p className="mt-1 text-blue-100">
                CLIA ID: 05D19824 | San Diego, California
              </p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={<FileText className="h-5 w-5" />}
            label="Total Templates"
            value={predefinedTemplates.length.toString()}
            trend="Available"
            trendUp={true}
          />
          <StatCard
            icon={<Clock className="h-5 w-5" />}
            label="Recent Reports"
            value="0"
            trend="Last 7 days"
            trendUp={null}
          />
          <StatCard
            icon={<TrendingUp className="h-5 w-5" />}
            label="Reports Generated"
            value="0"
            trend="This month"
            trendUp={null}
          />
          <StatCard
            icon={<FileText className="h-5 w-5" />}
            label="Active Templates"
            value={predefinedTemplates.length.toString()}
            trend="All active"
            trendUp={true}
          />
        </div>

        {/* Quick Actions */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Recent Reports - Empty State */}
          <div className="lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-slate-900">Recent Reports</h2>
              <Link
                href="/dashboard/records"
                className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
              >
                View All
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            
            <div className="rounded-[24px] border border-slate-200 bg-white p-12">
              <div className="flex flex-col items-center text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
                  <FileText className="h-8 w-8 text-slate-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900">No reports yet</h3>
                <p className="mt-2 max-w-sm text-slate-500">
                  Start creating reports using our predefined templates. Your recent reports will appear here.
                </p>
                <Link
                  href="/dashboard/templates"
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-medium text-white transition hover:bg-slate-800"
                >
                  Browse Templates
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* Quick Templates */}
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-slate-900">Quick Start</h2>
              <Link
                href="/dashboard/templates"
                className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
              >
                All Templates
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="space-y-4">
              {recentTemplates.map((template) => (
                <Link
                  key={template.id}
                  href={`/studio?template=${template.id}`}
                  className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-blue-200 hover:shadow-md"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <FileText className="h-6 w-6" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="truncate font-medium text-slate-900">
                      {template.name}
                    </h4>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {template.testCount} tests • {template.category}
                    </p>
                  </div>
                  <ArrowRight className="h-5 w-5 shrink-0 text-slate-400" />
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Popular Templates */}
        <div>
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-slate-900">Popular Templates</h2>
            <Link
              href="/dashboard/templates"
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              View All Templates
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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

function StatCard({
  icon,
  label,
  value,
  trend,
  trendUp,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  trend: string;
  trendUp: boolean | null;
}) {
  return (
    <div className="rounded-[24px] border border-slate-200 bg-white p-6">
      <div className="flex items-start justify-between">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          {icon}
        </div>
        {trendUp !== null && (
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
              trendUp
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {trendUp ? "↑" : "↓"} {trend}
          </span>
        )}
        {trendUp === null && (
          <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
            {trend}
          </span>
        )}
      </div>
      <div className="mt-4">
        <p className="text-3xl font-bold text-slate-900">{value}</p>
        <p className="mt-1 text-sm text-slate-500">{label}</p>
      </div>
    </div>
  );
}
