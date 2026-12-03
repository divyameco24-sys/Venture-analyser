import { AlertCircle, ArrowRight, RotateCcw } from "lucide-react";
import type { FormEvent } from "react";
import { DIMENSION_RUBRIC, SAMPLE_IDEA_PRESETS } from "../data/sampleIdeas";
import type { BusinessIdeaInput } from "../types/analysis";

interface IdeaIntakeFormProps {
  formData: BusinessIdeaInput;
  onChange: (next: BusinessIdeaInput) => void;
  onSubmit: (input: BusinessIdeaInput) => void;
  isLoading: boolean;
  error: string | null;
}

const REVENUE_MODELS = [
  "B2B SaaS / Recurring Subscription",
  "Consumer Subscription",
  "Marketplace / Transaction Take Rate",
  "E-Commerce / Physical Product",
  "Productized Service / Agency",
  "Hardware + Software Bundle",
  "Usage-Based / API Pricing",
  "Advertising / Media",
  "Other / Hybrid",
];

const BUDGET_TIERS = [
  "Bootstrapped (<$5k)",
  "Seed ($5k - $50k)",
  "Funded ($50k - $500k)",
  "Capital-Intensive ($500k+)",
];

export function IdeaIntakeForm({
  formData,
  onChange,
  onSubmit,
  isLoading,
  error,
}: IdeaIntakeFormProps) {
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleReset = () => {
    onChange({
      idea: "",
      targetMarket: "",
      revenueModel: "",
      budget: "",
      geography: "",
      refinementNotes: undefined,
    });
  };

  const ideaCharCount = formData.idea.length;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="space-y-2">
        <h1
          className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl max-w-3xl"
          style={{ textWrap: "balance" }}
        >
          Test whether a business idea can work before you commit capital.
        </h1>
        <p className="max-w-2xl text-base text-slate-600 leading-relaxed">
          Describe any startup, local business, or product concept below. VentureGrade scores real-world demand, unit economics, acquisition friction, and execution risk.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-stretch">
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-7 flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 sm:p-7"
        >
          <div className="space-y-5">
            <div>
              <div className="flex items-baseline justify-between gap-4">
                <label
                  htmlFor="business-idea-input"
                  className="block text-sm font-semibold text-slate-900"
                >
                  Business Idea Description
                </label>
                <span className="font-mono text-xs tabular-nums text-slate-400">
                  {ideaCharCount} / 5000
                </span>
              </div>
              <textarea
                id="business-idea-input"
                rows={5}
                required
                minLength={10}
                maxLength={5000}
                value={formData.idea}
                onChange={(e) => onChange({ ...formData, idea: e.target.value })}
                placeholder="Explain what you are selling, who buys it, what painful problem it solves, and how the product or service operates..."
                className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 leading-relaxed focus:border-blue-700 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="target-market-input"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Target Customer / Market
                </label>
                <input
                  id="target-market-input"
                  type="text"
                  value={formData.targetMarket}
                  onChange={(e) =>
                    onChange({ ...formData, targetMarket: e.target.value })
                  }
                  placeholder="e.g., Independent dental clinics"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="revenue-model-input"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Revenue Model
                </label>
                <select
                  id="revenue-model-input"
                  value={formData.revenueModel}
                  onChange={(e) =>
                    onChange({ ...formData, revenueModel: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:bg-white focus:outline-none"
                >
                  <option value="">Auto-detect or specify below</option>
                  {REVENUE_MODELS.map((model) => (
                    <option key={model} value={model}>
                      {model}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="budget-input"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Starting Capital / Budget
                </label>
                <select
                  id="budget-input"
                  value={formData.budget}
                  onChange={(e) => onChange({ ...formData, budget: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:bg-white focus:outline-none"
                >
                  <option value="">Bootstrapped / Flexible</option>
                  {BUDGET_TIERS.map((tier) => (
                    <option key={tier} value={tier}>
                      {tier}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="geography-input"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Region / Geography
                </label>
                <input
                  id="geography-input"
                  type="text"
                  value={formData.geography}
                  onChange={(e) =>
                    onChange({ ...formData, geography: e.target.value })
                  }
                  placeholder="e.g., United States, EU, India, Local city"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4">
              <p className="text-xs font-medium text-slate-500">
                Or load a benchmark case to test the analyzer:
              </p>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {SAMPLE_IDEA_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onChange({ ...preset.input })}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left transition-colors hover:border-slate-300 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-700"
                  >
                    <p className="truncate text-xs font-semibold text-slate-900">
                      {preset.label}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-slate-500">
                      {preset.summary}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
                <span>{error}</span>
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
            <button
              type="button"
              onClick={handleReset}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>

            <button
              type="submit"
              disabled={isLoading || formData.idea.trim().length < 10}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 whitespace-nowrap shrink-0"
            >
              {isLoading ? "Running Analysis..." : "Run Viability Analysis"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>

        <aside className="xl:col-span-5 flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 sm:p-7">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              01. Weighted Scoring Rubric
            </h2>
            <p className="mt-1 text-sm text-slate-600 leading-relaxed">
              Every submitted idea is graded across six commercial dimensions. The weighted total determines the final verdict.
            </p>

            <div className="mt-5 divide-y divide-slate-200 border-t border-b border-slate-200">
              {DIMENSION_RUBRIC.map((dim) => (
                <div key={dim.key} className="py-3">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-sm font-medium text-slate-900">
                      {dim.name}
                    </span>
                    <span className="font-mono text-xs font-semibold tabular-nums text-slate-700">
                      {dim.weight}%
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                    {dim.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 space-y-2.5 pt-1">
            <h3 className="text-xs font-semibold tracking-wide text-slate-500">
              Verdict Classification Thresholds
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between gap-3">
                <span className="font-semibold text-emerald-700">
                  Viable — Can Work
                </span>
                <span className="font-mono tabular-nums text-slate-700">
                  70 – 100 pts
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="font-semibold text-amber-700">
                  Conditional — Needs Refinement
                </span>
                <span className="font-mono tabular-nums text-slate-700">
                  45 – 69 pts
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="font-semibold text-red-700">
                  High Risk — Unlikely As Framed
                </span>
                <span className="font-mono tabular-nums text-slate-700">
                  0 – 44 pts
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
