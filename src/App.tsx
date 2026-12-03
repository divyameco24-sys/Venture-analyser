import { useEffect, useState } from "react";
import { AnalysisReport } from "./components/AnalysisReport";
import { CompareView } from "./components/CompareView";
import { Header, type AppView } from "./components/Header";
import { IdeaIntakeForm } from "./components/IdeaIntakeForm";
import { MethodologyView } from "./components/MethodologyView";
import { Sidebar } from "./components/Sidebar";
import type { BusinessAnalysisReport, BusinessIdeaInput } from "./types/analysis";

const STORAGE_KEY = "venturegrade_reports_v1";

const EMPTY_INPUT: BusinessIdeaInput = {
  idea: "",
  targetMarket: "",
  revenueModel: "",
  budget: "",
  geography: "",
};

function loadSavedReports(): BusinessAnalysisReport[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [reports, setReports] = useState<BusinessAnalysisReport[]>(() =>
    loadSavedReports()
  );
  const [activeView, setActiveView] = useState<AppView>("analyzer");
  const [activeReportId, setActiveReportId] = useState<string | null>(() => {
    const initial = loadSavedReports();
    return initial.length > 0 ? initial[0].id : null;
  });
  const [formData, setFormData] = useState<BusinessIdeaInput>(EMPTY_INPUT);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sidebarOpenMobile, setSidebarOpenMobile] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }, [reports]);

  const activeReport =
    reports.find((r) => r.id === activeReportId) ?? null;

  const runAnalysis = async (
    input: BusinessIdeaInput,
    previousReport?: BusinessAnalysisReport
  ) => {
    setError(null);
    setIsLoading(true);
    setActiveView("analyzer");

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...input,
          previousScore: previousReport?.overallScore,
          previousTitle: previousReport?.title,
        }),
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        const message =
          typeof payload.error === "string"
            ? payload.error
            : `Analysis failed with status ${response.status}.`;
        setError(message);
        setIsLoading(false);
        return;
      }

      const newReport = payload as BusinessAnalysisReport;
      setReports((prev) => [newReport, ...prev]);
      setActiveReportId(newReport.id);
      setIsLoading(false);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Network error while contacting the analysis server."
      );
      setIsLoading(false);
    }
  };

  const handleNewEvaluation = () => {
    setError(null);
    setActiveReportId(null);
    setActiveView("analyzer");
  };

  const handleSelectReport = (id: string) => {
    setError(null);
    setActiveReportId(id);
    setActiveView("analyzer");
  };

  const handleDeleteReport = (id: string) => {
    setReports((prev) => {
      const next = prev.filter((r) => r.id !== id);
      if (activeReportId === id) {
        setActiveReportId(next.length > 0 ? next[0].id : null);
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Header
        activeView={activeView}
        onNavigate={setActiveView}
        onNewEvaluation={handleNewEvaluation}
        onToggleSidebar={() => setSidebarOpenMobile((v) => !v)}
      />

      <div className="flex flex-1 min-w-0">
        <Sidebar
          reports={reports}
          activeReportId={activeView === "analyzer" ? activeReportId : null}
          isOpenMobile={sidebarOpenMobile}
          onCloseMobile={() => setSidebarOpenMobile(false)}
          onSelectReport={handleSelectReport}
          onDeleteReport={handleDeleteReport}
          onNewEvaluation={handleNewEvaluation}
        />

        <main className="flex-1 min-w-0 px-4 py-6 sm:px-8 sm:py-8">
          {/* Mobile secondary view switcher below header */}
          <div className="no-print mb-6 flex items-center gap-1 rounded-lg bg-slate-200/70 p-1 md:hidden">
            {(
              [
                { id: "analyzer", label: "Analyzer" },
                { id: "compare", label: "Compare" },
                { id: "methodology", label: "Methodology" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveView(tab.id)}
                className={`flex-1 rounded-md py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  activeView === tab.id
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeView === "analyzer" && (
            <>
              {isLoading || activeReport ? (
                <AnalysisReport
                  report={activeReport}
                  isLoading={isLoading}
                  error={error}
                  onBackToForm={handleNewEvaluation}
                  onReEvaluate={(nextInput, prev) => runAnalysis(nextInput, prev)}
                />
              ) : (
                <IdeaIntakeForm
                  formData={formData}
                  onChange={setFormData}
                  onSubmit={(input) => runAnalysis(input)}
                  isLoading={isLoading}
                  error={error}
                />
              )}
            </>
          )}

          {activeView === "compare" && (
            <CompareView
              reports={reports}
              onStartNew={handleNewEvaluation}
              onOpenReport={handleSelectReport}
            />
          )}

          {activeView === "methodology" && (
            <MethodologyView onStartEvaluation={handleNewEvaluation} />
          )}
        </main>
      </div>
    </div>
  );
}
