import { notFound } from 'next/navigation';
import { getReportById } from '@/lib/reports';
import { supabaseAdmin } from '@/lib/supabase';
import Link from 'next/link';
import { Download, ArrowLeft, FileText, Calendar, User, FlaskConical } from 'lucide-react';

interface ReportViewPageProps {
  params: {
    id: string;
  };
}

export default async function ReportViewPage({ params }: ReportViewPageProps) {
  const { id } = params;

  // Fetch report from database
  const result = await getReportById(id);

  if (!result.success || !result.report) {
    notFound();
  }

  const report = result.report;

  // Get PDF URL
  const { data: urlData } = supabaseAdmin.storage
    .from('reports')
    .getPublicUrl(report.pdf_path);

  const pdfUrl = urlData.publicUrl;

  // Format date
  const reportDate = new Date(report.created_at).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-blue-100 flex items-center justify-center">
                <FlaskConical className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-900">
                  Dr Noor Medical Laboratory
                </h1>
                <p className="text-sm text-slate-500">
                  Laboratory Report Viewer
                </p>
              </div>
            </div>
            <a
              href={pdfUrl}
              download={`report-${report.patient_id}.pdf`}
              className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
            >
              <Download className="h-4 w-4" />
              Download PDF
            </a>
          </div>
        </div>
      </header>

      {/* Report Content */}
      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="bg-white rounded-[28px] shadow-lg border border-slate-200 overflow-hidden">
          {/* Report Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-8 py-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">
                  {report.template_type.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())} Report
                </h2>
                <p className="mt-2 text-blue-100">
                  Report ID: {report.id}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-blue-100">Generated on</p>
                <p className="text-lg font-semibold">{reportDate}</p>
              </div>
            </div>
          </div>

          {/* Patient Information */}
          <div className="px-8 py-6 border-b border-slate-200">
            <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-4">
              Patient Information
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div>
                <p className="text-xs text-slate-500 uppercase">Patient ID</p>
                <p className="text-sm font-medium text-slate-900 mt-1">{report.patient_id}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase">Patient Name</p>
                <p className="text-sm font-medium text-slate-900 mt-1">{report.patient_name}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase">Collected</p>
                <p className="text-sm font-medium text-slate-900 mt-1">
                  {report.report_data.collectedAt}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase">Reported</p>
                <p className="text-sm font-medium text-slate-900 mt-1">
                  {report.report_data.reportedAt}
                </p>
              </div>
            </div>
          </div>

          {/* Test Results */}
          <div className="px-8 py-6">
            <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-4">
              Test Results
            </h3>
            <div className="overflow-hidden rounded-2xl border border-slate-200">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase">
                      Test Parameter
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase">
                      Result
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase">
                      Unit
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase">
                      Reference Range
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase">
                      Flag
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {report.report_data.rows.map((row, index) => (
                    <tr key={index} className="hover:bg-slate-50">
                      <td className="px-4 py-3 text-sm text-slate-900">
                        {row.parameter}
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-slate-900">
                        {row.result}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {row.unit}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {row.referenceRange}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            row.flag === 'Normal'
                              ? 'bg-green-100 text-green-800'
                              : row.flag === 'High'
                              ? 'bg-red-100 text-red-800'
                              : row.flag === 'Low'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-slate-100 text-slate-800'
                          }`}
                        >
                          {row.flag}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Remarks */}
          {report.report_data.remarks && (
            <div className="px-8 py-6 border-t border-slate-200 bg-slate-50">
              <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-3">
                Remarks
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                {report.report_data.remarks}
              </p>
            </div>
          )}

          {/* Footer */}
          <div className="px-8 py-4 border-t border-slate-200 bg-slate-50">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <p>
                This is a computer-generated report and does not require signature.
              </p>
              <p>
                Generated by Dr Noor Medical Laboratory
              </p>
            </div>
          </div>
        </div>

        {/* Back to Dashboard (if logged in) */}
        <div className="mt-6 text-center">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
        </div>
      </main>
    </div>
  );
}
