import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Download,
  Printer,
  RefreshCw,
  TrendingDown,
  TrendingUp,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import type {
  BusinessAnalysisReport,
  BusinessIdeaInput,
  RiskSeverity,
  VerdictTier,
} from "../types/analysis";

interface AnalysisReportProps {
  report: BusinessAnalysisReport | null;
  isLoading: boolean;
  onBackToForm: () => void;
  onReEvaluate: (
    nextInput: BusinessIdeaInput,
    previousReport: BusinessAnalysisReport
  ) => void;
  error: string | null;
}

const VERDICT_CONFIG: Record<
  VerdictTier,
  {
    label: string;
    shortStatus: string;
    textClass: string;
    surfaceClass: string;
    barClass: string;
    Icon: typeof CheckCircle2;
  }
> = {
  VIABLE: {
    label: "Viable — Can Work",
    shortStatus: "Favorable Fundamentals",
    textClass: "text-emerald-700",
    surfaceClass: "border-emerald-200 bg-emerald-50/60",
    barClass: "bg-emerald-600",
    Icon: CheckCircle2,
  },
  CONDITIONAL: {
    label: "Conditional — Needs Refinement",
    shortStatus: "Execution & Margin Risks",
    textClass: "text-amber-700",
    surfaceClass: "border-amber-200 bg-amber-50/60",
    barClass: "bg-amber-600",
    Icon: AlertTriangle,
  },
  HIGH_RISK: {
    label: "High Risk — Unlikely As Framed",
    shortStatus: "Structural Headwinds",
    textClass: "text-red-700",
    surfaceClass: "border-red-200 bg-red-50/60",
    barClass: "bg-red-600",
    Icon: XCircle,
  },
};

const SEVERITY_TEXT: Record<RiskSeverity, string> = {
  High: "text-red-700",
  Medium: "text-amber-700",
  Low: "text-slate-600",
};

function getScoreColorClass(score: number): string {
  if (score >= 70) return "bg-emerald-600";
  if (score >= 45) return "bg-amber-500";
  return "bg-red-600";
}

function getRatingTextClass(label: string): string {
  const lower = label.toLowerCase();
  if (lower.includes("strong") || lower.includes("favorable")) return "text-emerald-700";
  if (lower.includes("weak") || lower.includes("critical") || lower.includes("high")) {
    return "text-red-700";
  }
  return "text-amber-700";
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function buildMarkdownBrief(report: BusinessAnalysisReport): string {
  const lines = [
    `# ${report.title}`,
    `Sector: ${report.sector} | Overall Viability Score: ${report.overallScore}/100 | Verdict: ${VERDICT_CONFIG[report.verdict].label}`,
    ``,
    `## 01. Executive Verdict`,
    `**${report.verdictHeadline}**`,
    ``,
    report.executiveSummary,
    ``,
    `## 02. Financial & Market Reality`,
    `- Time to First Revenue: ${report.financialReality.timeToFirstRevenue}`,
    `- Capital Intensity: ${report.financialReality.capitalIntensity}`,
    `- Gross Margin Outlook: ${report.financialReality.grossMarginOutlook}`,
    `- Estimated CAC Payback: ${report.financialReality.estimatedCacPayback}`,
    `- Primary Bottleneck: ${report.financialReality.primaryBottleneck}`,
    ``,
    report.financialReality.economicsSummary,
    ``,
    `## 03. Dimension Breakdown`,
    ...report.dimensions.map(
      (d) =>
        `- **${d.name}** (${Math.round(d.weight * 100)}% weight): ${d.score}/100 (${d.ratingLabel}) — ${d.rationale}`
    ),
    ``,
    `## 04. Strengths`,
    ...report.strengths.map((s) => `- ${s}`),
    ``,
    `## 05. Critical Risks & Mitigations`,
    ...report.risks.map(
      (r) => `- **[${r.severity}] ${r.title}**: ${r.explanation} Mitigation: ${r.mitigation}`
    ),
    ``,
    `## 06. Go-To-Market & 90-Day Validation Plan`,
    `- Ideal First Customer: ${report.goToMarket.idealFirstCustomer}`,
    `- Primary Channel: ${report.goToMarket.primaryChannel}`,
    `- Pricing Strategy: ${report.goToMarket.pricingStrategy}`,
    ``,
    ...report.validationRoadmap.map(
      (v) => `- **${v.timeframe}**: ${v.milestone} (Success metric: ${v.successMetric})`
    ),
    ``,
    `## 07. Recommended Pivots`,
    ...report.pivotRecommendations.map((p) => `- ${p}`),
  ];
  return lines.join("\n");
}

export function AnalysisReport({
  report,
  isLoading,
  onBackToForm,
  onReEvaluate,
  error,
}: AnalysisReportProps) {
  const [showRefinePanel, setShowRefinePanel] = useState(false);
  const [refineNotes, setRefineNotes] = useState("");
  const [editedBudget, setEditedBudget] = useState("");
  const [editedModel, setEditedModel] = useState("");

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
          <p className="text-sm font-semibold text-blue-700">
            Running Business Viability Evaluation
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Evaluating market urgency, unit economics, competitive moat, acquisition channels, and 90-day validation milestones...
          </p>
          <div className="mt-6 space-y-4 animate-pulse">
            <div className="h-8 w-2/3 rounded bg-slate-200" />
            <div className="h-4 w-full rounded bg-slate-100" />
            <div className="h-4 w-5/6 rounded bg-slate-100" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 rounded-xl border border-slate-200 bg-white p-6 lg:grid-cols-4 animate-pulse">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="space-y-2">
              <div className="h-3 w-24 rounded bg-slate-100" />
              <div className="h-6 w-20 rounded bg-slate-200" />
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 animate-pulse">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="flex items-center justify-between gap-4 py-2">
              <div className="h-4 w-48 rounded bg-slate-200" />
              <div className="h-3 w-40 rounded bg-slate-100" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!report) return null;

  const verdictStyle = VERDICT_CONFIG[report.verdict];
  const VerdictIcon = verdictStyle.Icon;
  const scoreDelta =
    typeof report.previousScore === "number"
      ? report.overallScore - report.previousScore
      : null;

  const handleOpenRefine = (prefillNote?: string) => {
    setRefineNotes(prefillNote || "");
    setEditedBudget(report.input.budget);
    setEditedModel(report.input.revenueModel);
    setShowRefinePanel(true);
  };

  const handleRunRefinement = () => {
    if (!refineNotes.trim() && editedBudget === report.input.budget && editedModel === report.input.revenueModel) {
      return;
    }
    onReEvaluate(
      {
        ...report.input,
        budget: editedBudget,
        revenueModel: editedModel,
        refinementNotes: refineNotes.trim() || "Updated commercial parameters",
      },
      report
    );
    setShowRefinePanel(false);
  };

  const handleDownloadBrief = () => {
    const md = buildMarkdownBrief(report);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${report.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-viability-report.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-12">
      {/* Contextual Workspace Breadcrumb & Actions */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-2 text-sm text-slate-500 min-w-0">
          <button
            type="button"
            onClick={onBackToForm}
            className="inline-flex items-center gap-1.5 font-medium text-slate-700 hover:text-slate-900 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
            Analyzer
          </button>
          <span aria-hidden="true">/</span>
          <span className="truncate font-medium text-slate-900">{report.title}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleOpenRefine()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refine & Re-Test
          </button>
          <button
            type="button"
            onClick={handleDownloadBrief}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            Export Brief
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Printer className="h-3.5 w-3.5" />
            Print
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {/* Inline Stress-Test / Refinement Drawer */}
      {showRefinePanel && (
        <section className="no-print rounded-xl border border-blue-200 bg-white p-6 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Stress-Test & Refine Assumptions
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                Modify your pricing, target buyer, or budget constraints and re-run the viability model to measure the score impact.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowRefinePanel(false)}
              className="text-xs font-medium text-slate-500 hover:text-slate-800"
            >
              Cancel
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <label
                htmlFor="refine-notes"
                className="block text-xs font-semibold text-slate-700"
              >
                Strategic Change or Pivot Scenario
              </label>
              <textarea
                id="refine-notes"
                rows={3}
                value={refineNotes}
                onChange={(e) => setRefineNotes(e.target.value)}
                placeholder="e.g., Switch from $15/mo consumer app to $250/mo B2B wellness benefit sold to HR departments..."
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="refine-model"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Updated Revenue Model
                </label>
                <input
                  id="refine-model"
                  type="text"
                  value={editedModel}
                  onChange={(e) => setEditedModel(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="refine-budget"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Updated Starting Capital
                </label>
                <input
                  id="refine-budget"
                  type="text"
                  value={editedBudget}
                  onChange={(e) => setEditedBudget(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={handleRunRefinement}
              className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap shrink-0"
            >
              Re-Run Viability Score
            </button>
          </div>
        </section>
      )}

      {/* 01. Executive Verdict */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
          <span className="font-medium text-slate-700">{report.sector}</span>
          <span aria-hidden="true">·</span>
          <span>{report.businessModelSummary}</span>
          <span aria-hidden="true">·</span>
          <span>Evaluated {formatDate(report.createdAt)}</span>
          {scoreDelta !== null && (
            <>
              <span aria-hidden="true">·</span>
              <span
                className={`inline-flex items-center gap-1 font-mono font-semibold tabular-nums ${
                  scoreDelta >= 0 ? "text-emerald-700" : "text-red-700"
                }`}
              >
                {scoreDelta >= 0 ? (
                  <TrendingUp className="h-3.5 w-3.5" />
                ) : (
                  <TrendingDown className="h-3.5 w-3.5" />
                )}
                {scoreDelta >= 0 ? `+${scoreDelta}` : scoreDelta} pts vs prior
              </span>
            </>
          )}
        </div>

        <div className="mt-4 flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="min-w-0 flex-1 space-y-2.5">
            <h1
              className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
              style={{ textWrap: "balance" }}
            >
              {report.title}
            </h1>
            <div className="flex items-center gap-2 text-sm font-semibold">
              <VerdictIcon className={`h-4 w-4 shrink-0 ${verdictStyle.textClass}`} />
              <span className={verdictStyle.textClass}>{verdictStyle.label}</span>
              <span aria-hidden="true" className="text-slate-300">
                /
              </span>
              <span className="text-slate-600 font-normal">
                {verdictStyle.shortStatus}
              </span>
            </div>
            <p className="text-base font-medium text-slate-900 leading-snug pt-1">
              {report.verdictHeadline}
            </p>
            <p className="max-w-[70ch] text-sm text-slate-600 leading-relaxed">
              {report.executiveSummary}
            </p>
          </div>

          <div
            className={`shrink-0 rounded-xl border px-6 py-5 text-left md:text-right md:min-w-[200px] ${verdictStyle.surfaceClass}`}
          >
            <p className="text-xs font-medium text-slate-600">
              Weighted Viability Score
            </p>
            <div className="mt-1 flex items-baseline gap-1 md:justify-end">
              <span className="font-mono text-4xl font-semibold tracking-tight tabular-nums text-slate-900">
                {report.overallScore}
              </span>
              <span className="font-mono text-sm tabular-nums text-slate-500">
                / 100
              </span>
            </div>
            <p className={`mt-1 text-xs font-semibold ${verdictStyle.textClass}`}>
              {report.verdict === "VIABLE"
                ? "Passes 70pt Viability Threshold"
                : report.verdict === "CONDITIONAL"
                  ? "Between 45–69pt Threshold"
                  : "Below 45pt Viability Floor"}
            </p>
          </div>
        </div>

        {/* Calibrated Score Spectrum */}
        <div className="mt-6 border-t border-slate-200 pt-5">
          <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 mb-2">
            <span>0 — High Risk</span>
            <span>45 — Conditional</span>
            <span>70 — Viable</span>
            <span>100</span>
          </div>
          <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-slate-100 flex">
            <div className="h-full w-[45%] bg-red-200/80 border-r border-white" />
            <div className="h-full w-[25%] bg-amber-200/80 border-r border-white" />
            <div className="h-full w-[30%] bg-emerald-200/80" />
            <div
              className="absolute top-0 bottom-0 w-1 bg-slate-900"
              style={{ left: `calc(${report.overallScore}% - 2px)` }}
              aria-hidden="true"
            />
          </div>
        </div>
      </section>

      {/* 02. Financial & Market Reality Check */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="font-display text-base font-semibold text-slate-900">
            02. Financial & Market Reality Check
          </h2>
        </div>

        <div className="grid grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 lg:grid-cols-4">
          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">
              Time to First Revenue
            </p>
            <p className="mt-1.5 font-mono text-base font-semibold tabular-nums text-slate-900">
              {report.financialReality.timeToFirstRevenue}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">
              Capital Intensity
            </p>
            <p className="mt-1.5 font-mono text-base font-semibold tabular-nums text-slate-900">
              {report.financialReality.capitalIntensity}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">
              Gross Margin Outlook
            </p>
            <p className="mt-1.5 font-mono text-base font-semibold tabular-nums text-slate-900">
              {report.financialReality.grossMarginOutlook}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">
              Est. CAC Payback
            </p>
            <p className="mt-1.5 font-mono text-base font-semibold tabular-nums text-slate-900">
              {report.financialReality.estimatedCacPayback}
            </p>
          </div>
        </div>

        <div className="border-t border-slate-200 px-6 py-5 grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="text-xs font-semibold text-slate-500">
              Primary Bottleneck
            </p>
            <p className="mt-1 text-sm font-medium text-slate-900 leading-relaxed">
              {report.financialReality.primaryBottleneck}
            </p>
          </div>
          <div className="md:col-span-7 md:border-l md:border-slate-200 md:pl-6">
            <p className="text-xs font-semibold text-slate-500">
              Cash Flow & Break-Even Dynamics
            </p>
            <p className="mt-1 text-sm text-slate-600 leading-relaxed">
              {report.financialReality.economicsSummary}
            </p>
          </div>
        </div>
      </section>

      {/* 03. Six-Dimension Viability Breakdown */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex items-baseline justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <h2 className="font-display text-base font-semibold text-slate-900">
            03. Dimension Breakdown
          </h2>
          <span className="text-xs text-slate-500">
            Weighted contribution to overall score
          </span>
        </div>

        <div className="divide-y divide-slate-200">
          {report.dimensions.map((dim) => (
            <div
              key={dim.key}
              className="grid grid-cols-1 gap-4 px-6 py-4 md:grid-cols-12 md:items-center"
            >
              <div className="md:col-span-4">
                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-semibold text-slate-900">
                    {dim.name}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-slate-400">
                    ({Math.round(dim.weight * 100)}%)
                  </span>
                </div>
                <p
                  className={`mt-0.5 text-xs font-semibold ${getRatingTextClass(dim.ratingLabel)}`}
                >
                  {dim.ratingLabel}
                </p>
              </div>

              <div className="md:col-span-3 flex items-center gap-3">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${getScoreColorClass(dim.score)}`}
                    style={{ width: `${dim.score}%` }}
                  />
                </div>
                <span className="w-12 text-right font-mono text-sm font-semibold tabular-nums text-slate-900">
                  {dim.score}
                </span>
              </div>

              <div className="md:col-span-5">
                <p className="text-xs text-slate-600 leading-relaxed">
                  {dim.rationale}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 04. Strengths & Critical Risks */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="grid grid-cols-1 divide-y divide-slate-200 lg:grid-cols-12 lg:divide-y-0 lg:divide-x">
          <div className="lg:col-span-5 p-6">
            <h2 className="font-display text-base font-semibold text-slate-900">
              04. What Works (Strengths)
            </h2>
            <ul className="mt-4 divide-y divide-slate-100">
              {report.strengths.map((strength, idx) => (
                <li
                  key={idx}
                  className="py-3 first:pt-0 last:pb-0 text-sm text-slate-700 leading-relaxed"
                >
                  <span className="font-mono text-xs font-semibold text-emerald-700 mr-2 tabular-nums">
                    0{idx + 1}.
                  </span>
                  {strength}
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7 p-6">
            <h2 className="font-display text-base font-semibold text-slate-900">
              05. Why It Might Fail (Risks & Mitigations)
            </h2>
            <div className="mt-4 divide-y divide-slate-100">
              {report.risks.map((risk, idx) => (
                <div key={idx} className="py-3.5 first:pt-0 last:pb-0 space-y-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900">
                      {risk.title}
                    </h3>
                    <span
                      className={`text-xs font-semibold ${SEVERITY_TEXT[risk.severity]}`}
                    >
                      {risk.severity} Risk
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {risk.explanation}
                  </p>
                  <p className="text-xs text-slate-800 leading-relaxed">
                    <span className="font-semibold text-slate-900">Mitigation: </span>
                    {risk.mitigation}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 05. Go-To-Market & 90-Day Validation Plan */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="font-display text-base font-semibold text-slate-900">
            06. Go-To-Market & 90-Day Validation Roadmap
          </h2>
        </div>

        <div className="grid grid-cols-1 divide-y divide-slate-200 border-b border-slate-200 md:grid-cols-3 md:divide-y-0 md:divide-x">
          <div className="p-5">
            <p className="text-xs font-semibold text-slate-500">
              Ideal First Customer
            </p>
            <p className="mt-1.5 text-sm text-slate-800 leading-relaxed">
              {report.goToMarket.idealFirstCustomer}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs font-semibold text-slate-500">
              Primary Acquisition Channel
            </p>
            <p className="mt-1.5 text-sm text-slate-800 leading-relaxed">
              {report.goToMarket.primaryChannel}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs font-semibold text-slate-500">
              Recommended Pricing Strategy
            </p>
            <p className="mt-1.5 text-sm text-slate-800 leading-relaxed">
              {report.goToMarket.pricingStrategy}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="px-6 py-3 w-36">Timeframe</th>
                <th className="px-6 py-3">Validation Milestone</th>
                <th className="px-6 py-3">Go / No-Go Success Metric</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {report.validationRoadmap.map((step, idx) => (
                <tr key={idx} className="hover:bg-slate-50/70">
                  <td className="px-6 py-3.5 font-mono text-xs font-semibold tabular-nums text-slate-700 whitespace-nowrap align-top">
                    {step.timeframe}
                  </td>
                  <td className="px-6 py-3.5 text-slate-800 leading-relaxed align-top">
                    {step.milestone}
                  </td>
                  <td className="px-6 py-3.5 text-slate-600 leading-relaxed align-top">
                    {step.successMetric}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 06. Pivot & Improvement Recommendations */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="font-display text-base font-semibold text-slate-900">
            07. Strategic Pivots to Raise Viability
          </h2>
        </div>

        <div className="divide-y divide-slate-200">
          {report.pivotRecommendations.map((pivot, idx) => (
            <div
              key={idx}
              className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <p className="text-sm text-slate-700 leading-relaxed max-w-3xl">
                <span className="font-mono text-xs font-semibold text-slate-400 mr-2 tabular-nums">
                  0{idx + 1}.
                </span>
                {pivot}
              </p>
              <button
                type="button"
                onClick={() => handleOpenRefine(pivot)}
                className="no-print self-start sm:self-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0"
              >
                Apply & Re-Test
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
