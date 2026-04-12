"use client";

import { FileText, ArrowRight } from "lucide-react";
import Link from "next/link";

interface TemplateCardProps {
  id: string;
  name: string;
  description: string;
  category: string;
  testCount: number;
}

export function TemplateCard({
  id,
  name,
  description,
  category,
  testCount,
}: TemplateCardProps) {
  return (
    <div className="group relative overflow-hidden rounded-[24px] border border-slate-200 bg-white p-6 transition hover:shadow-lg hover:border-blue-200">
      {/* Icon Background */}
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
        <FileText className="h-7 w-7" />
      </div>

      {/* Category Badge */}
      <div className="mb-3">
        <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
          {category}
        </span>
      </div>

      {/* Title & Description */}
      <h3 className="mb-2 text-lg font-semibold text-slate-900">{name}</h3>
      <p className="mb-4 text-sm text-slate-500 line-clamp-2">{description}</p>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-400">{testCount} tests</span>
        <Link
          href={`/studio?template=${id}`}
          className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
        >
          Use Template
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
