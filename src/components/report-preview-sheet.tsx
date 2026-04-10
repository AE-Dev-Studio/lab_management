"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

import {
  getEnabledColumns,
  isFlagged,
  type ReportBuilderState,
} from "@/lib/report-builder";

const PAGE_WIDTH = 820;
const PAGE_HEIGHT = 1120;

export function ReportPreviewSheet({
  report,
  logoSrc,
}: {
  report: ReportBuilderState;
  logoSrc: string;
}) {
  const columns = getEnabledColumns(report.columns);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    function updateScale() {
      const container = containerRef.current;
      if (!container) {
        return;
      }

      const rect = container.getBoundingClientRect();
      const availableWidth = Math.max(rect.width - 8, 320);
      const availableHeight = Math.max(window.innerHeight - rect.top - 24, 480);
      const nextScale = Math.min(availableWidth / PAGE_WIDTH, availableHeight / PAGE_HEIGHT, 1);

      setScale(nextScale);
    }

    const container = containerRef.current;
    if (!container) {
      return;
    }

    updateScale();

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => updateScale())
        : null;

    observer?.observe(container);
    window.addEventListener("resize", updateScale);

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", updateScale);
    };
  }, []);

  return (
    <div ref={containerRef} className="w-full">
      <div
        className="relative mx-auto overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.12)]"
        style={{ width: PAGE_WIDTH * scale, height: PAGE_HEIGHT * scale }}
      >
        <div
          className="relative h-[1120px] w-[820px] origin-top-left overflow-hidden bg-white px-7 py-6"
          style={{ transform: `scale(${scale})` }}
        >
          <Image
            src={logoSrc}
            alt=""
            unoptimized
            width={250}
            height={250}
            className="pointer-events-none absolute left-1/2 top-[330px] h-[250px] w-[250px] -translate-x-1/2 opacity-[0.05]"
          />

          <div className="relative z-10">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div className="flex min-w-0 flex-1 items-start gap-4">
                <Image
                  src={logoSrc}
                  alt="Laboratory logo"
                  unoptimized
                  width={60}
                  height={60}
                  className="h-[60px] w-[60px] rounded-xl object-cover"
                />
                <div className="min-w-0">
                  <h2 className="text-[21px] font-semibold tracking-tight text-slate-950">
                    {report.lab.name}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">{report.lab.addressLine1}</p>
                  <p className="text-sm text-slate-500">
                    {report.lab.addressLine2} | {report.lab.phone}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-blue-600">
                  {report.lab.registration}
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                  {report.report.department}
                </p>
                <h3 className="mt-1 text-[20px] font-semibold tracking-tight text-slate-950">
                  {report.report.title}
                </h3>
                <p className="mt-1 text-sm text-slate-500">{report.report.subtitle}</p>
              </div>

              <div className="rounded-2xl border border-blue-100 bg-blue-50 px-4 py-3 text-right shadow-sm">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-blue-600">
                  Report ID
                </p>
                <p className="mt-1 text-base font-semibold text-slate-950">{report.report.reportId}</p>
              </div>
            </div>

            <div className="mt-4 grid gap-3 lg:grid-cols-2">
              <PreviewInfoCard
                title="Patient Details"
                items={[
                  ["Patient", report.patient.patientName],
                  ["Patient ID", report.patient.patientId],
                  ["Age / Sex", `${report.patient.age} / ${report.patient.sex}`],
                  ["Referred By", report.patient.referredBy],
                ]}
              />
              <PreviewInfoCard
                title="Specimen Details"
                items={[
                  ["Sample", report.patient.sampleType],
                  ["Collected", report.report.collectedAt],
                  ["Reported", report.report.reportedAt],
                  ["Department", report.report.department],
                ]}
              />
            </div>

            <div className="mt-5 overflow-hidden rounded-[22px] border border-slate-200">
              <div
                className="grid"
                style={{
                  gridTemplateColumns: columns.map((column) => `minmax(0, ${column.width}fr)`).join(" "),
                  backgroundColor: report.theme.primaryColor,
                }}
              >
                {columns.map((column) => (
                  <div
                    key={column.id}
                    className="border-r border-white/15 px-3 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white last:border-r-0"
                    style={{ textAlign: column.align }}
                  >
                    {column.label}
                  </div>
                ))}
              </div>

              <div className="divide-y divide-slate-200 bg-white">
                {report.rows.map((row) => {
                  const alert = isFlagged(row.flag);

                  return (
                    <div
                      key={row.id}
                      className="grid text-sm"
                      style={{
                        gridTemplateColumns: columns.map((column) => `minmax(0, ${column.width}fr)`).join(" "),
                      }}
                    >
                      {columns.map((column) => {
                        const value = row[column.field];
                        const emphasize = alert && (column.field === "result" || column.field === "flag");

                        return (
                          <div
                            key={`${row.id}-${column.id}`}
                            className={`px-3 py-2.5 ${emphasize ? "font-semibold text-red-700" : "text-slate-700"}`}
                            style={{ textAlign: column.align }}
                          >
                            {value}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 rounded-[22px] border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Remarks</p>
              <p className="mt-2 text-sm leading-6 text-slate-600">{report.signatory.remarks}</p>
            </div>

            <div className="mt-7 flex justify-end">
              <div className="w-full max-w-[250px] text-center">
                <div className="mb-3 border-t border-slate-300" />
                <p className="text-base font-semibold text-slate-950">{report.signatory.reviewedBy}</p>
                <p className="mt-1 text-sm text-slate-500">{report.signatory.designation}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PreviewInfoCard({
  title,
  items,
}: {
  title: string;
  items: Array<[string, string]>;
}) {
  return (
    <div className="rounded-[22px] border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">{title}</p>
      <div className="mt-3 space-y-2.5">
        {items.map(([label, value]) => (
          <div key={label} className="flex items-start justify-between gap-4 text-sm">
            <span className="text-slate-500">{label}</span>
            <span className="text-right font-semibold text-slate-900">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
