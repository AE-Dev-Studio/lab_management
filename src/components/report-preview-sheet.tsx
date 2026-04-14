"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";

import {
  buildReportPages,
  getEnabledColumns,
  computeFlag,
  shouldPinSummaryToBottom,
  type ReportBuilderState,
  type ReportPageChunk,
} from "@/lib/report-builder";

const PAGE_WIDTH = 820;
const PAGE_HEIGHT = 1120;
const SEPARATOR_COLOR = "#16a34a";

export function ReportPreviewSheet({
  report,
  logoSrc,
  zoomMultiplier = 1,
}: {
  report: ReportBuilderState;
  logoSrc: string;
  zoomMultiplier?: number;
}) {
  const columns = getEnabledColumns(report.columns);
  const pages = useMemo(() => buildReportPages(report.rows), [report.rows]);
  const [activePageIndex, setActivePageIndex] = useState(0);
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
      const availableHeight = Math.max(window.innerHeight - rect.top - 140, 420);
      const fitScale = Math.min(availableWidth / PAGE_WIDTH, availableHeight / PAGE_HEIGHT, 1);
      const nextScale = Math.min(fitScale * zoomMultiplier, 1.5);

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
  }, [zoomMultiplier]);

  const currentPageIndex = Math.min(activePageIndex, pages.length - 1);
  const activePage = pages[currentPageIndex];

  return (
    <div ref={containerRef} className="w-full space-y-4">
      <div
        className="relative mx-auto overflow-hidden border border-slate-300 bg-white"
        style={{ width: PAGE_WIDTH * scale, height: PAGE_HEIGHT * scale }}
      >
        <div
          className="relative h-[1120px] w-[820px] origin-top-left overflow-hidden bg-white px-7 py-6"
          style={{ transform: `scale(${scale})` }}
        >
          <ReportPreviewPage report={report} page={activePage} logoSrc={logoSrc} columns={columns} />
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 rounded-[22px] border border-slate-200 bg-white px-4 py-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
            Pages
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Switch report pages here as the content grows.
          </p>
        </div>
        <p className="text-sm font-medium text-slate-600">
          Page {activePage.pageNumber} of {activePage.totalPages}
        </p>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-1">
        {pages.map((page, index) => (
          <button
            key={page.id}
            type="button"
            onClick={() => setActivePageIndex(index)}
            className={`shrink-0 rounded-2xl border bg-white p-2 text-left transition ${
              index === currentPageIndex
                ? "border-blue-500 ring-2 ring-blue-100"
                : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <PageThumbnail page={page} report={report} logoSrc={logoSrc} />
            <div className="mt-2 flex items-center justify-between px-1">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                Page {page.pageNumber}
              </span>
              <span className="text-xs text-slate-400">
                {page.showSummary ? "Summary" : `${page.rows.length} rows`}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function ReportPreviewPage({
  report,
  page,
  logoSrc,
  columns,
}: {
  report: ReportBuilderState;
  page: ReportPageChunk;
  logoSrc: string;
  columns: ReturnType<typeof getEnabledColumns>;
}) {
  const pinSummaryToBottom = shouldPinSummaryToBottom(page);

  return (
    <>
      <Image
        src={logoSrc}
        alt=""
        unoptimized
        width={410}
        height={410}
        className="pointer-events-none absolute left-1/2 top-[240px] h-[410px] w-[410px] -translate-x-1/2 object-contain opacity-[0.06]"
      />

      <div className="relative z-10 flex h-full flex-col">
        <PreviewHeader report={report} logoSrc={logoSrc} page={page} />

        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          <DetailPanel
            title="Patient Details"
            items={[
              ["Patient", report.patient.patientName],
              ["Patient ID", report.patient.patientId],
              ["Age / Sex", `${report.patient.age} / ${report.patient.sex}`],
              ["Referred By", report.patient.referredBy],
            ]}
          />
          <DetailPanel
            title="Specimen Details"
            items={[
              ["Sample", report.patient.sampleType],
              ["Department", report.report.department],
            ]}
          />
        </div>

        <div className="mt-5 min-h-0 flex-1">
          <div className="overflow-hidden border border-slate-300">
            <div
              className="grid border-b border-slate-300"
              style={{
                gridTemplateColumns: columns.map((column) => `${column.width}px`).join(" "),
                backgroundColor: report.theme.primaryColor,
              }}
            >
              {columns.map((column) => (
                <div
                  key={column.id}
                  className="min-w-0 truncate border-r border-white/20 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-white last:border-r-0"
                  style={{ textAlign: column.align }}
                >
                  {column.label}
                </div>
              ))}
            </div>

            <div>
              {page.rows.length === 0 ? (
                <div className="px-3 py-10 text-center text-sm text-slate-400">
                  Remarks and certification page
                </div>
              ) : null}
              {page.rows.map((row) => {
                // Compute flag based on result vs reference range
                const flagValue = computeFlag(row.result, row.referenceRange);
                const isHigh = flagValue === "H";
                const isLow = flagValue === "L";

                return (
                  <div
                    key={row.id}
                    className="grid border-b border-slate-200 text-[12px] last:border-b-0"
                    style={{
                      gridTemplateColumns: columns.map((column) => `${column.width}px`).join(" "),
                    }}
                  >
                    {columns.map((column) => {
                      let value = row[column.field];
                      
                      // For flag column, show H/L only (not Normal)
                      if (column.field === "flag") {
                        value = flagValue;
                      }
                      
                      // Determine styling
                      let cellClass = "min-w-0 truncate whitespace-nowrap px-3 py-2.5 text-slate-700";
                      
                      // Result column styling
                      if (column.field === "result") {
                        if (isHigh) {
                          cellClass = "min-w-0 truncate whitespace-nowrap px-3 py-2.5 font-bold text-red-600";
                        } else if (isLow) {
                          cellClass = "min-w-0 truncate whitespace-nowrap px-3 py-2.5 font-bold text-blue-600";
                        }
                      }
                      
                      // Flag column styling
                      if (column.field === "flag" && flagValue) {
                        cellClass = isHigh 
                          ? "min-w-0 truncate whitespace-nowrap px-3 py-2.5 font-bold text-red-600" 
                          : "min-w-0 truncate whitespace-nowrap px-3 py-2.5 font-bold text-blue-600";
                      }

                      return (
                        <div
                          key={`${row.id}-${column.id}`}
                          className={cellClass}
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
        </div>

        {page.showSummary && pinSummaryToBottom ? (
          <div className="pointer-events-none absolute inset-x-0 bottom-[78px] z-20">
            <PreviewSummaryPanel report={report} />
          </div>
        ) : (
          <>
            {page.showSummary ? <PreviewSummaryPanel report={report} /> : null}
          </>
        )}

        <div className="mt-auto">
          <ReportFooter report={report} logoSrc={logoSrc} page={page} />
        </div>
      </div>
    </>
  );
}

function PreviewHeader({
  report,
  logoSrc,
  page,
}: {
  report: ReportBuilderState;
  logoSrc: string;
  page: ReportPageChunk;
}) {
  return (
    <>
      <div
        className="flex items-start justify-between gap-4 border-b-2 pb-4"
        style={{ borderBottomColor: SEPARATOR_COLOR }}
      >
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <Image
            src={logoSrc}
            alt="Laboratory logo"
            unoptimized
            width={96}
            height={96}
            className="h-24 w-24 object-contain"
          />
          <div className="min-w-0">
            <h2 className="text-[19px] font-semibold leading-tight tracking-tight text-slate-950">
              {report.lab.name}
            </h2>
            <p className="mt-1 text-[12px] text-slate-500">{report.lab.addressLine1}</p>
            <p className="text-[12px] text-slate-500">
              {report.lab.addressLine2} | {report.lab.phone}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-600">
            {report.lab.registration}
          </p>
          <p className="mt-10 text-[10px] text-slate-400">
            Page {page.pageNumber} / {page.totalPages}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
            {report.report.department}
          </p>
          <h3 className="mt-1 text-[18px] font-semibold tracking-tight text-slate-950">
            {report.report.title}
          </h3>
          <p className="mt-1 text-[12px] text-slate-500">{report.report.subtitle}</p>
        </div>

        <div className="border border-slate-300 bg-white px-3 py-2 text-right">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
            Report ID
          </p>
          <p className="mt-1 text-[12px] font-medium text-slate-900">{report.report.reportId}</p>
        </div>
      </div>
    </>
  );
}

function DetailPanel({
  title,
  items,
}: {
  title: string;
  items: Array<[string, string]>;
}) {
  return (
    <div className="border border-slate-300 bg-white px-4 py-3">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
        {title}
      </p>
      <div className="mt-2 space-y-2">
        {items.map(([label, value]) => (
          <div key={label} className="flex items-start justify-between gap-4 text-[12px]">
            <span className="text-slate-500">{label}</span>
            <span className="text-right font-medium text-slate-900">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function PreviewSummaryPanel({ report }: { report: ReportBuilderState }) {
  return (
    <div className="border border-slate-300 bg-white/70 px-4 py-3">
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
            Reviewed By
          </p>
          <p className="mt-1 text-[11px] leading-5 text-slate-600">{report.signatory.reviewedBy}</p>
          <p className="text-[10px] text-slate-500">{report.signatory.designation}</p>
        </div>
      </div>
    </div>
  );
}

function ReportFooter({
  report,
  logoSrc,
  page,
}: {
  report: ReportBuilderState;
  logoSrc: string;
  page: ReportPageChunk;
}) {
  return (
    <div
      className="border-t-2 pt-3"
      style={{ borderTopColor: SEPARATOR_COLOR }}
    >
      <div className="flex items-end justify-between gap-4">
        <div className="flex items-center gap-3">
          <Image
            src={logoSrc}
            alt="Laboratory logo"
            unoptimized
            width={56}
            height={56}
            className="h-14 w-14 object-contain"
          />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-700">
              {report.lab.name}
            </p>
            <p className="text-[11px] text-slate-500">{report.lab.phone}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="mt-1 text-[10px] text-slate-400">
            Page {page.pageNumber} of {page.totalPages}
          </p>
        </div>
      </div>
    </div>
  );
}

function PageThumbnail({
  page,
  report,
  logoSrc,
}: {
  page: ReportPageChunk;
  report: ReportBuilderState;
  logoSrc: string;
}) {
  return (
    <div className="relative h-[120px] w-[88px] overflow-hidden border border-slate-200 bg-white">
      <div className="absolute inset-0 scale-[0.106] origin-top-left bg-white">
        <div className="relative h-[1120px] w-[820px] px-7 py-6">
          <Image
            src={logoSrc}
            alt=""
            unoptimized
            width={250}
            height={250}
            className="pointer-events-none absolute left-1/2 top-[330px] h-[250px] w-[250px] -translate-x-1/2 opacity-[0.04]"
          />
          <PreviewHeader report={report} logoSrc={logoSrc} page={page} />
        </div>
      </div>
    </div>
  );
}
