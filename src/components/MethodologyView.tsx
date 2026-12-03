import { ArrowRight } from "lucide-react";
import { DIMENSION_RUBRIC } from "../data/sampleIdeas";

interface MethodologyViewProps {
  onStartEvaluation: () => void;
}

export function MethodologyView({ onStartEvaluation }: MethodologyViewProps) {
  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-12">
      <div className="space-y-2">
        <h1
          className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
          style={{ textWrap: "balance" }}
        >
          How VentureGrade Evaluates Whether a Business Idea Can Work
        </h1>
        <p className="max-w-2xl text-sm text-slate-600 leading-relaxed">
          Every business concept is scored across six commercial dimensions weighted by their real-world impact on early survival and unit profitability.
        </p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="font-display text-base font-semibold text-slate-900">
            01. Six Weighted Evaluation Dimensions
          </h2>
        </div>

        <div className="divide-y divide-slate-200">
          {DIMENSION_RUBRIC.map((item) => (
            <div
              key={item.key}
              className="flex flex-col gap-2 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="max-w-xl">
                <h3 className="text-sm font-semibold text-slate-900">
                  {item.name}
                </h3>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
              <span className="font-mono text-sm font-semibold tabular-nums text-slate-900 shrink-0">
                {item.weight}% Weight
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="font-display text-base font-semibold text-slate-900">
            02. Verdict Thresholds & Calibration
          </h2>
        </div>

        <div className="divide-y divide-slate-200">
          <div className="grid grid-cols-1 gap-2 px-6 py-4 sm:grid-cols-12 sm:items-center">
            <div className="sm:col-span-4">
              <p className="text-sm font-semibold text-emerald-700">
                Viable — Can Work
              </p>
              <p className="font-mono text-xs tabular-nums text-slate-500">
                70 – 100 points
              </p>
            </div>
            <p className="sm:col-span-8 text-xs text-slate-600 leading-relaxed">
              Clear evidence of buyer urgency, defensible economics, and a practical channel to acquire initial paying customers within stated capital limits. Proceed directly to the 90-day validation gates.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2 px-6 py-4 sm:grid-cols-12 sm:items-center">
            <div className="sm:col-span-4">
              <p className="text-sm font-semibold text-amber-700">
                Conditional — Needs Refinement
              </p>
              <p className="font-mono text-xs tabular-nums text-slate-500">
                45 – 69 points
              </p>
            </div>
            <p className="sm:col-span-8 text-xs text-slate-600 leading-relaxed">
              Workable core premise paired with a significant commercial hurdle—such as high customer acquisition cost, thin margins, or two-sided marketplace cold-start risk. Apply the recommended pivots and re-test before building.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2 px-6 py-4 sm:grid-cols-12 sm:items-center">
            <div className="sm:col-span-4">
              <p className="text-sm font-semibold text-red-700">
                High Risk — Unlikely As Framed
              </p>
              <p className="font-mono text-xs tabular-nums text-slate-500">
                0 – 44 points
              </p>
            </div>
            <p className="sm:col-span-8 text-xs text-slate-600 leading-relaxed">
              Severe mismatch between willingness to pay, competition, regulatory barriers, or starting budget. Requires a fundamental shift in target buyer, pricing structure, or value proposition before investing time or capital.
            </p>
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onStartEvaluation}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
        >
          Evaluate a Business Idea
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
