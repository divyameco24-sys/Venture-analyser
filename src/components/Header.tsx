import { Menu } from "lucide-react";

export type AppView = "analyzer" | "compare" | "methodology";

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onNewEvaluation: () => void;
  onToggleSidebar: () => void;
}

export function Header({
  activeView,
  onNavigate,
  onNewEvaluation,
  onToggleSidebar,
}: HeaderProps) {
  return (
    <header className="no-print sticky top-0 z-30 flex h-14 items-center justify-between gap-8 border-b border-slate-200 bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 lg:hidden"
          aria-label="Toggle saved evaluations sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>
        <a
          href="#analyzer"
          onClick={(e) => {
            e.preventDefault();
            onNavigate("analyzer");
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          VentureGrade
        </a>
      </div>

      <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
        <button
          type="button"
          onClick={() => onNavigate("analyzer")}
          className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
            activeView === "analyzer"
              ? "border-blue-700 text-slate-900"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          Analyzer
        </button>
        <button
          type="button"
          onClick={() => onNavigate("compare")}
          className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
            activeView === "compare"
              ? "border-blue-700 text-slate-900"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          Compare
        </button>
        <button
          type="button"
          onClick={() => onNavigate("methodology")}
          className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
            activeView === "methodology"
              ? "border-blue-700 text-slate-900"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          Methodology
        </button>
      </nav>

      <div className="flex items-center shrink-0">
        <button
          type="button"
          onClick={onNewEvaluation}
          className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 whitespace-nowrap shrink-0"
        >
          New Evaluation
        </button>
      </div>
    </header>
  );
}
