import { Check, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import type { BusinessAnalysisReport, VerdictTier } from "../types/analysis";

interface CompareViewProps {
  reports: BusinessAnalysisReport[];
  onStartNew: () => void;
  onOpenReport: (id: string) => void;
}

const VERDICT_LABEL: Record<VerdictTier, string> = {
  VIABLE: "Viable",
  CONDITIONAL: "Conditional",
  HIGH_RISK: "High Risk",
};

const VERDICT_CLASS: Record<VerdictTier, string> = {
  VIABLE: "text-emerald-700",
  CONDITIONAL: "text-amber-700",
  HIGH_RISK: "text-red-700",
};

export function CompareView({
  reports,
  onStartNew,
  onOpenReport,
}: CompareViewProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    setSelectedIds((prev) => {
      const valid = prev.filter((id) => reports.some((r) => r.id === id));
      if (valid.length >= 2) return valid;
      return reports.slice(0, Math.min(3, reports.length)).map((r) => r.id);
    });
  }, [reports]);

  const toggleSelection = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((x) => x !== id);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  if (reports.length < 2) {
    return (
      <div className="mx-auto max-w-4xl rounded-xl border border-slate-200 bg-white p-10 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Compare Business Ideas Side by Side
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 leading-relaxed">
          Evaluate at least two business concepts in the Analyzer to compare their viability scores, unit economics, and bottlenecks here.
        </p>
        <p className="mt-3 font-mono text-xs tabular-nums text-slate-500">
          {reports.length} of 2 evaluations saved
        </p>
        <button
          type="button"
          onClick={onStartNew}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
        >
          Evaluate {reports.length === 0 ? "First" : "Another"} Idea
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    );
  }

  const compared = reports.filter((r) => selectedIds.includes(r.id));
  const highestOverall = compared.length
    ? Math.max(...compared.map((r) => r.overallScore))
    : 0;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Side-by-Side Viability Comparison
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Select up to 3 evaluated ideas below to compare commercial scores, capital requirements, and primary bottlenecks.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="text-xs font-semibold text-slate-500 mb-3">
          Select Evaluations ({selectedIds.length} / 3 active)
        </p>
        <div className="flex flex-wrap gap-2">
          {reports.map((report) => {
            const active = selectedIds.includes(report.id);
            return (
              <button
                key={report.id}
                type="button"
                onClick={() => toggleSelection(report.id)}
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? "border-blue-700 bg-blue-50 text-blue-900"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
              >
                {active && <Check className="h-3.5 w-3.5 text-blue-700" />}
                <span className="max-w-[180px] truncate">{report.title}</span>
                <span className="font-mono tabular-nums text-slate-500">
                  {report.overallScore}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {compared.length < 2 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
          Select at least 2 evaluations above to render the comparison matrix.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80">
                <th className="w-56 px-6 py-4 text-xs font-semibold text-slate-500">
                  Evaluation Metric
                </th>
                {compared.map((r) => (
                  <th key={r.id} className="px-6 py-4 align-top">
                    <button
                      type="button"
                      onClick={() => onOpenReport(r.id)}
                      className="text-left font-display text-sm font-bold text-slate-900 hover:text-blue-700 hover:underline"
                    >
                      {r.title}
                    </button>
                    <p className="mt-0.5 text-xs font-normal text-slate-500">
                      {r.sector}
                    </p>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              <tr>
                <td className="px-6 py-3.5 font-medium text-slate-700">
                  Overall Score
                </td>
                {compared.map((r) => (
                  <td key={r.id} className="px-6 py-3.5">
                    <span
                      className={`font-mono text-lg font-bold tabular-nums ${
                        r.overallScore === highestOverall
                          ? "text-blue-700"
                          : "text-slate-900"
                      }`}
                    >
                      {r.overallScore}
                    </span>
                    <span className="font-mono text-xs text-slate-400"> / 100</span>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="px-6 py-3.5 font-medium text-slate-700">
                  Verdict
                </td>
                {compared.map((r) => (
                  <td
                    key={r.id}
                    className={`px-6 py-3.5 font-semibold ${VERDICT_CLASS[r.verdict]}`}
                  >
                    {VERDICT_LABEL[r.verdict]}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="px-6 py-3.5 font-medium text-slate-700">
                  Capital Intensity
                </td>
                {compared.map((r) => (
                  <td
                    key={r.id}
                    className="px-6 py-3.5 font-mono text-xs font-medium text-slate-800"
                  >
                    {r.financialReality.capitalIntensity}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="px-6 py-3.5 font-medium text-slate-700">
                  Gross Margin Outlook
                </td>
                {compared.map((r) => (
                  <td
                    key={r.id}
                    className="px-6 py-3.5 font-mono text-xs font-medium tabular-nums text-slate-800"
                  >
                    {r.financialReality.grossMarginOutlook}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="px-6 py-3.5 font-medium text-slate-700">
                  Time to First Revenue
                </td>
                {compared.map((r) => (
                  <td
                    key={r.id}
                    className="px-6 py-3.5 font-mono text-xs font-medium tabular-nums text-slate-800"
                  >
                    {r.financialReality.timeToFirstRevenue}
                  </td>
                ))}
              </tr>

              {compared[0].dimensions.map((dim, idx) => {
                const maxDimScore = Math.max(
                  ...compared.map((r) => r.dimensions[idx]?.score ?? 0)
                );
                return (
                  <tr key={dim.key}>
                    <td className="px-6 py-3.5 text-xs font-medium text-slate-600">
                      {dim.name}{" "}
                      <span className="font-mono text-slate-400">
                        ({Math.round(dim.weight * 100)}%)
                      </span>
                    </td>
                    {compared.map((r) => {
                      const d = r.dimensions[idx];
                      const isTop = (d?.score ?? 0) === maxDimScore;
                      return (
                        <td key={r.id} className="px-6 py-3.5">
                          <div className="flex items-center gap-2">
                            <span
                              className={`font-mono text-sm tabular-nums ${
                                isTop
                                  ? "font-bold text-slate-900"
                                  : "font-medium text-slate-600"
                              }`}
                            >
                              {d?.score ?? 0}
                            </span>
                            <span className="text-xs text-slate-500">
                              {d?.ratingLabel}
                            </span>
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}

              <tr>
                <td className="px-6 py-4 font-medium text-slate-700 align-top">
                  Primary Bottleneck
                </td>
                {compared.map((r) => (
                  <td
                    key={r.id}
                    className="px-6 py-4 text-xs text-slate-600 leading-relaxed align-top"
                  >
                    {r.financialReality.primaryBottleneck}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
