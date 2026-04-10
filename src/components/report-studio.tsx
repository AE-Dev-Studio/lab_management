"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { pdf } from "@react-pdf/renderer";
import {
  ChevronDown,
  Download,
  FlaskConical,
  ListPlus,
  Minus,
  MinusCircle,
  MoveDown,
  MoveUp,
  Plus,
  RefreshCcw,
  TableProperties,
} from "lucide-react";

import { ReportPreviewSheet } from "@/components/report-preview-sheet";
import {
  BLOOD_ROW_FIELDS,
  buildColumnId,
  buildRowId,
  type BloodRowField,
  type CellAlignment,
  type ReportColumn,
} from "@/lib/report-builder";
import {
  columnsAtom,
  patientAtom,
  resetStudioAtom,
  rowsAtom,
  signatoryAtom,
  studioStateAtom,
} from "@/lib/report-atoms";
import { reportLogoSrc } from "@/lib/report-logo";
import { BloodTestReportPdf } from "@/lib/report-pdf";

export function ReportStudio() {
  const [patient, setPatient] = useAtom(patientAtom);
  const [columns, setColumns] = useAtom(columnsAtom);
  const [rows, setRows] = useAtom(rowsAtom);
  const [signatory, setSignatory] = useAtom(signatoryAtom);
  const reportState = useAtomValue(studioStateAtom);
  const resetStudio = useSetAtom(resetStudioAtom);

  const [isGenerating, setIsGenerating] = useState(false);
  const [editorWidth, setEditorWidth] = useState(620);
  const [isResizing, setIsResizing] = useState(false);
  const [previewZoom, setPreviewZoom] = useState(1);
  const [openSections, setOpenSections] = useState({
    format: true,
    patient: true,
    results: true,
    signoff: true,
  });
  const layoutRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (signatory.reviewedBy === "Dr. Amelia Warren") {
      setSignatory({
        ...signatory,
        reviewedBy: "Dr Noor Ul Ain",
      });
    }
  }, [setSignatory, signatory]);

  useEffect(() => {
    if (!isResizing) {
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      return;
    }

    function handlePointerMove(event: PointerEvent) {
      if (!layoutRef.current) {
        return;
      }

      const bounds = layoutRef.current.getBoundingClientRect();
      const minWidth = 420;
      const maxWidth = Math.max(minWidth, bounds.width - 420);
      const nextWidth = event.clientX - bounds.left;

      setEditorWidth(Math.min(Math.max(nextWidth, minWidth), maxWidth));
    }

    function handlePointerUp() {
      setIsResizing(false);
    }

    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);

    return () => {
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [isResizing]);

  async function handleDownloadPdf() {
    try {
      setIsGenerating(true);
      const absoluteLogoSrc = `${window.location.origin}${reportLogoSrc}`;

      const blob = await pdf(
        <BloodTestReportPdf report={reportState} logoSrc={absoluteLogoSrc} />,
      ).toBlob();

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${patient.patientName.toLowerCase().replace(/\s+/g, "-")}-blood-report.pdf`;
      link.click();
      URL.revokeObjectURL(url);
    } finally {
      setIsGenerating(false);
    }
  }

  function handleAddColumn() {
    const nextIndex = columns.length + 1;
    const newColumn: ReportColumn = {
      id: buildColumnId(),
      label: `Column ${nextIndex}`,
      field: "parameter",
      width: 16,
      align: "left",
      enabled: true,
    };

    setColumns([...columns, newColumn]);
  }

  function handleAddRow() {
    setRows([
      ...rows,
      {
        id: buildRowId(),
        parameter: "New biomarker",
        result: "",
        unit: "",
        referenceRange: "",
        flag: "Normal",
        method: "",
      },
    ]);
  }

  function moveColumn(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= columns.length) {
      return;
    }

    const next = [...columns];
    [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
    setColumns(next);
  }

  function moveRow(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= rows.length) {
      return;
    }

    const next = [...rows];
    [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
    setRows(next);
  }

  function toggleSection(section: keyof typeof openSections) {
    setOpenSections((current) => ({
      ...current,
      [section]: !current[section],
    }));
  }

  return (
    <main className="min-h-screen">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 px-5 py-6 lg:px-8 xl:px-10">
        <section ref={layoutRef} className="flex flex-col gap-6 xl:flex-row xl:items-start">
          <aside
            className="w-full xl:sticky xl:top-6 xl:shrink-0"
            style={{ maxWidth: editorWidth, flexBasis: `${editorWidth}px` }}
          >
            <div className="space-y-5 rounded-[32px] bg-white p-2 pb-6 xl:max-h-[calc(100vh-2rem)] xl:overflow-y-auto xl:pr-2">
                <ControlCard
                  icon={<ListPlus className="h-5 w-5" />}
                  title="Patient details"
                  description="Patient and specimen fields shown above the result table."
                  open={openSections.patient}
                  onToggle={() => toggleSection("patient")}
                >
                  <div className="grid gap-4 md:grid-cols-2">
                    <TextField label="Patient name" value={patient.patientName} onChange={(value) => setPatient({ ...patient, patientName: value })} />
                    <TextField label="Patient ID" value={patient.patientId} onChange={(value) => setPatient({ ...patient, patientId: value })} />
                    <TextField label="Age" value={patient.age} onChange={(value) => setPatient({ ...patient, age: value })} />
                    <TextField label="Sex" value={patient.sex} onChange={(value) => setPatient({ ...patient, sex: value })} />
                    <TextField label="Referred by" value={patient.referredBy} onChange={(value) => setPatient({ ...patient, referredBy: value })} />
                    <TextField label="Sample type" value={patient.sampleType} onChange={(value) => setPatient({ ...patient, sampleType: value })} />
                  </div>
                </ControlCard>

                <ControlCard
                  icon={<TableProperties className="h-5 w-5" />}
                  title="Report format"
                  description="Columns, order, alignment, and widths."
                  open={openSections.format}
                  onToggle={() => toggleSection("format")}
                  action={
                    <button
                      type="button"
                      onClick={handleAddColumn}
                      className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700"
                    >
                      <ListPlus className="h-4 w-4" />
                      Add column
                    </button>
                  }
                >
                  <div className="space-y-4">
                    {columns.map((column, index) => (
                      <div key={column.id} className="rounded-[20px] border border-slate-200 bg-white p-4">
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900">{column.label}</p>
                            <p className="text-xs text-slate-500">Width weight: {column.width}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => moveColumn(index, -1)}
                              className="rounded-full border border-slate-200 p-2 text-slate-500 transition hover:border-slate-300 hover:text-slate-900"
                              aria-label={`Move ${column.label} up`}
                            >
                              <MoveUp className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveColumn(index, 1)}
                              className="rounded-full border border-slate-200 p-2 text-slate-500 transition hover:border-slate-300 hover:text-slate-900"
                              aria-label={`Move ${column.label} down`}
                            >
                              <MoveDown className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setColumns(columns.filter((item) => item.id !== column.id))}
                              className="rounded-full border border-red-200 p-2 text-red-500 transition hover:border-red-300 hover:bg-red-50"
                              aria-label={`Remove ${column.label}`}
                            >
                              <MinusCircle className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                          <TextField
                            label="Label"
                            value={column.label}
                            onChange={(value) => setColumns(columns.map((item) => (item.id === column.id ? { ...item, label: value } : item)))}
                          />
                          <SelectField
                            label="Maps to"
                            value={column.field}
                            options={BLOOD_ROW_FIELDS.map((field) => ({ value: field.value, label: field.label }))}
                            onChange={(value) => setColumns(columns.map((item) => (item.id === column.id ? { ...item, field: value as BloodRowField } : item)))}
                          />
                          <SelectField
                            label="Alignment"
                            value={column.align}
                            options={[
                              { value: "left", label: "Left" },
                              { value: "center", label: "Center" },
                              { value: "right", label: "Right" },
                            ]}
                            onChange={(value) => setColumns(columns.map((item) => (item.id === column.id ? { ...item, align: value as CellAlignment } : item)))}
                          />
                          <label className="grid min-w-0 gap-2 text-sm font-medium text-slate-700">
                            Width weight
                            <input
                              type="range"
                              min={8}
                              max={32}
                              step={1}
                              value={column.width}
                              onChange={(event) => setColumns(columns.map((item) => (item.id === column.id ? { ...item, width: Number(event.target.value) } : item)))}
                              className="w-full accent-blue-600"
                            />
                          </label>
                          <label className="flex min-h-[52px] min-w-0 items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 md:col-span-2 xl:col-span-2">
                            <input
                              type="checkbox"
                              checked={column.enabled}
                              onChange={(event) => setColumns(columns.map((item) => (item.id === column.id ? { ...item, enabled: event.target.checked } : item)))}
                              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                            />
                            Show this column in preview and PDF
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>
                </ControlCard>

                <ControlCard
                  icon={<FlaskConical className="h-5 w-5" />}
                  title="Test results"
                  description="Rows used in the blood test report."
                  open={openSections.results}
                  onToggle={() => toggleSection("results")}
                  action={
                    <button
                      type="button"
                      onClick={handleAddRow}
                      className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
                    >
                      <ListPlus className="h-4 w-4" />
                      Add row
                    </button>
                  }
                >
                  <div className="space-y-4">
                    {rows.map((row, index) => (
                      <div key={row.id} className="rounded-[20px] border border-slate-200 bg-white p-4">
                        <div className="mb-4 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900">
                              {row.parameter || "Untitled analyte"}
                            </p>
                            <p className="text-xs text-slate-500">Editable result row</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => moveRow(index, -1)}
                              className="rounded-full border border-slate-200 p-2 text-slate-500 transition hover:border-slate-300 hover:text-slate-900"
                              aria-label={`Move ${row.parameter || "row"} up`}
                            >
                              <MoveUp className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveRow(index, 1)}
                              className="rounded-full border border-slate-200 p-2 text-slate-500 transition hover:border-slate-300 hover:text-slate-900"
                              aria-label={`Move ${row.parameter || "row"} down`}
                            >
                              <MoveDown className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setRows(rows.filter((item) => item.id !== row.id))}
                              className="rounded-full border border-red-200 p-2 text-red-500 transition hover:border-red-300 hover:bg-red-50"
                              aria-label={`Remove ${row.parameter || "row"}`}
                            >
                              <MinusCircle className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                          <TextField label="Test name" value={row.parameter} onChange={(value) => setRows(rows.map((item) => (item.id === row.id ? { ...item, parameter: value } : item)))} />
                          <TextField label="Result" value={row.result} onChange={(value) => setRows(rows.map((item) => (item.id === row.id ? { ...item, result: value } : item)))} />
                          <TextField label="Unit" value={row.unit} onChange={(value) => setRows(rows.map((item) => (item.id === row.id ? { ...item, unit: value } : item)))} />
                          <TextField label="Reference range" value={row.referenceRange} onChange={(value) => setRows(rows.map((item) => (item.id === row.id ? { ...item, referenceRange: value } : item)))} />
                          <SelectField
                            label="Flag"
                            value={row.flag}
                            options={[
                              { value: "Normal", label: "Normal" },
                              { value: "High", label: "High" },
                              { value: "Low", label: "Low" },
                              { value: "Critical", label: "Critical" },
                            ]}
                            onChange={(value) => setRows(rows.map((item) => (item.id === row.id ? { ...item, flag: value } : item)))}
                          />
                          <TextField label="Method" value={row.method} onChange={(value) => setRows(rows.map((item) => (item.id === row.id ? { ...item, method: value } : item)))} />
                        </div>
                      </div>
                    ))}
                  </div>
                </ControlCard>

                <ControlCard
                  icon={<ListPlus className="h-5 w-5" />}
                  title="Remarks and sign-off"
                  description="Footer notes and approving doctor details."
                  open={openSections.signoff}
                  onToggle={() => toggleSection("signoff")}
                >
                  <div className="grid gap-4">
                    <TextAreaField label="Remarks" value={signatory.remarks} onChange={(value) => setSignatory({ ...signatory, remarks: value })} />
                    <div className="grid gap-4 md:grid-cols-2">
                      <TextField label="Reviewed by" value={signatory.reviewedBy} onChange={(value) => setSignatory({ ...signatory, reviewedBy: value })} />
                      <TextField label="Designation" value={signatory.designation} onChange={(value) => setSignatory({ ...signatory, designation: value })} />
                    </div>
                  </div>
                </ControlCard>
            </div>
          </aside>

          <button
            type="button"
            aria-label="Resize editor and preview panels"
            onPointerDown={(event) => {
              event.preventDefault();
              setIsResizing(true);
            }}
            className="hidden xl:flex xl:min-h-[calc(100vh-7rem)] xl:w-4 xl:shrink-0 xl:cursor-col-resize xl:items-center xl:justify-center"
          >
            <span className={`relative h-full w-px rounded-full bg-slate-200 transition ${isResizing ? "bg-blue-500" : ""}`}>
              <span className="absolute left-1/2 top-1/2 h-16 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-slate-200 bg-white shadow-sm" />
            </span>
          </button>

          <section className="min-w-0 flex-1">
            <div className="relative rounded-[32px] border border-white/80 bg-white/50 p-4 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur sm:p-6">
              <div className="absolute right-4 top-4 z-20 flex flex-wrap items-center gap-2 rounded-full border border-slate-200 bg-white/95 px-3 py-2 shadow-sm">
                <button
                  type="button"
                  onClick={() => resetStudio()}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:border-slate-300 hover:text-slate-950"
                  aria-label="Reset builder"
                >
                  <RefreshCcw className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewZoom((current) => Math.max(0.7, Number((current - 0.1).toFixed(2))))}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:border-slate-300 hover:text-slate-950"
                  aria-label="Zoom out"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewZoom(1)}
                  className="inline-flex h-9 min-w-12 items-center justify-center rounded-full border border-slate-200 px-3 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-950"
                  aria-label="Reset zoom"
                >
                  {Math.round(previewZoom * 100)}%
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewZoom((current) => Math.min(1.5, Number((current + 0.1).toFixed(2))))}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:border-slate-300 hover:text-slate-950"
                  aria-label="Zoom in"
                >
                  <Plus className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={isGenerating}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-950 text-white transition hover:bg-slate-800 disabled:cursor-wait disabled:opacity-70"
                  aria-label="Download PDF"
                >
                  <Download className="h-4 w-4" />
                </button>
              </div>
              <ReportPreviewSheet
                report={reportState}
                logoSrc={reportLogoSrc}
                zoomMultiplier={previewZoom}
              />
            </div>
          </section>
        </section>
      </div>
    </main>
  );
}

function ControlCard({
  icon,
  title,
  description,
  open,
  onToggle,
  action,
  children,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  open: boolean;
  onToggle: () => void;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-[28px] border border-white/80 bg-white/80 backdrop-blur">
      <div className="flex flex-wrap items-start justify-between gap-4 px-5 py-5">
        <button type="button" onClick={onToggle} className="flex min-w-0 flex-1 items-start gap-4 text-left">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
            {icon}
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-slate-950">{title}</span>
            <span className="mt-1 block text-xs leading-5 text-slate-500">{description}</span>
          </span>
        </button>
        <div className="flex items-center gap-3">
          {open ? action : null}
          <button
            type="button"
            onClick={onToggle}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:border-slate-300 hover:text-slate-950"
            aria-label={open ? "Collapse section" : "Expand section"}
          >
            <ChevronDown className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`} />
          </button>
        </div>
      </div>
      {open ? <div className="px-5 pb-5">{children}</div> : null}
    </section>
  );
}

function TextField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid min-w-0 gap-2 text-sm font-medium text-slate-700">
      {label}
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-w-0 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-950 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
      />
    </label>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid min-w-0 gap-2 text-sm font-medium text-slate-700">
      {label}
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={4}
        className="min-w-0 resize-y rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-950 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
      />
    </label>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid min-w-0 gap-2 text-sm font-medium text-slate-700">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-w-0 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-950 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
