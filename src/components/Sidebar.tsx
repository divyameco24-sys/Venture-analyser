import { Search, Trash2, X } from "lucide-react";
import { useMemo, useState } from "react";
import type { BusinessAnalysisReport, VerdictTier } from "../types/analysis";

interface SidebarProps {
  reports: BusinessAnalysisReport[];
  activeReportId: string | null;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onSelectReport: (id: string) => void;
  onDeleteReport: (id: string) => void;
  onNewEvaluation: () => void;
}

type FilterState = "ALL" | VerdictTier;

const VERDICT_SHORT_LABEL: Record<VerdictTier, string> = {
  VIABLE: "Viable",
  CONDITIONAL: "Conditional",
  HIGH_RISK: "High Risk",
};

const VERDICT_TEXT_CLASS: Record<VerdictTier, string> = {
  VIABLE: "text-emerald-700",
  CONDITIONAL: "text-amber-700",
  HIGH_RISK: "text-red-700",
};

export function Sidebar({
  reports,
  activeReportId,
  isOpenMobile,
  onCloseMobile,
  onSelectReport,
  onDeleteReport,
  onNewEvaluation,
}: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState<FilterState>("ALL");

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reports.filter((r) => {
      if (filter !== "ALL" && r.verdict !== filter) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.sector.toLowerCase().includes(q) ||
        r.input.idea.toLowerCase().includes(q)
      );
    });
  }, [reports, searchQuery, filter]);

  const content = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5">
        <h2 className="text-xs font-semibold tracking-wide text-slate-500">
          Saved Evaluations ({reports.length})
        </h2>
        <button
          type="button"
          onClick={onCloseMobile}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="border-b border-slate-200 p-3 space-y-2.5">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search ideas or sectors..."
            aria-label="Search saved evaluations"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:bg-white focus:outline-none"
          />
        </div>

        <div
          className="grid grid-cols-4 gap-1 rounded-lg bg-slate-100 p-1"
          role="group"
          aria-label="Filter evaluations by verdict"
        >
          {(
            [
              { id: "ALL", label: "All" },
              { id: "VIABLE", label: "Viable" },
              { id: "CONDITIONAL", label: "Mixed" },
              { id: "HIGH_RISK", label: "Risk" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`rounded-md px-1.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                filter === item.id
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
        {reports.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <p className="text-sm font-medium text-slate-800">No evaluations yet</p>
            <p className="mt-1 text-xs text-slate-500 leading-relaxed">
              Submit any business concept to generate a scored viability dossier.
            </p>
            <button
              type="button"
              onClick={() => {
                onNewEvaluation();
                onCloseMobile();
              }}
              className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors"
            >
              Start First Analysis
            </button>
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <p className="text-xs text-slate-500">No matching evaluations found.</p>
          </div>
        ) : (
          filteredReports.map((report) => {
            const isSelected = report.id === activeReportId;
            return (
              <div
                key={report.id}
                className={`group relative flex items-start justify-between gap-2 px-4 py-3 transition-colors ${
                  isSelected ? "bg-blue-50/70" : "hover:bg-slate-50"
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelectReport(report.id);
                    onCloseMobile();
                  }}
                  className="min-w-0 flex-1 text-left focus-visible:outline-2 focus-visible:outline-blue-700"
                >
                  <p
                    className={`truncate text-sm font-medium ${
                      isSelected ? "text-blue-950" : "text-slate-900"
                    }`}
                  >
                    {report.title}
                  </p>
                  <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                    <span className={`font-medium ${VERDICT_TEXT_CLASS[report.verdict]}`}>
                      {VERDICT_SHORT_LABEL[report.verdict]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-slate-700">
                      {report.overallScore}/100
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{report.sector}</span>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteReport(report.id);
                  }}
                  aria-label={`Delete ${report.title}`}
                  className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-400 opacity-0 transition-opacity hover:bg-slate-200/70 hover:text-red-700 group-hover:opacity-100 focus-visible:opacity-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="no-print hidden lg:block lg:w-[272px] shrink-0">
        <div className="sticky top-14 h-[calc(100vh-3.5rem)]">{content}</div>
      </aside>

      {/* Mobile drawer */}
      {isOpenMobile && (
        <div className="no-print fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full w-[288px] max-w-[85vw]">{content}</div>
        </div>
      )}
    </>
  );
}
