import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";
import type {
  BusinessAnalysisReport,
  BusinessIdeaInput,
  DimensionScore,
  VerdictTier,
} from "./src/types/analysis.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

const DIMENSION_WEIGHTS: Record<DimensionScore["key"], { name: string; weight: number }> = {
  market_demand: { name: "Market Demand & Urgency", weight: 0.25 },
  unit_economics: { name: "Unit Economics & Margin", weight: 0.2 },
  competitive_moat: { name: "Competitive Moat", weight: 0.15 },
  distribution: { name: "Distribution & Acquisition", weight: 0.15 },
  feasibility: { name: "Operational Feasibility", weight: 0.15 },
  regulatory_timing: { name: "Regulatory & Timing Fit", weight: 0.1 },
};

const ANALYSIS_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: "Concise 3-6 word name summarizing the business concept.",
    },
    sector: {
      type: Type.STRING,
      description: "Industry category, e.g. B2B SaaS, Healthcare Operations, Local Services.",
    },
    businessModelSummary: {
      type: Type.STRING,
      description: "One-line summary of how the business makes money.",
    },
    verdictHeadline: {
      type: Type.STRING,
      description:
        "Clear plain-language verdict statement answering whether this business can work and why.",
    },
    executiveSummary: {
      type: Type.STRING,
      description:
        "3-4 crisp sentences of candid, objective due diligence explaining why the idea succeeds or struggles.",
    },
    dimensions: {
      type: Type.OBJECT,
      properties: {
        market_demand: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER, description: "Score from 0 to 100." },
            ratingLabel: { type: Type.STRING, description: "Short label: Strong, Moderate, Weak, or Critical." },
            rationale: { type: Type.STRING, description: "2 concise sentences evaluating real buyer urgency." },
          },
          required: ["score", "ratingLabel", "rationale"],
        },
        unit_economics: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER, description: "Score from 0 to 100." },
            ratingLabel: { type: Type.STRING, description: "Short label: Strong, Moderate, Weak, or Critical." },
            rationale: { type: Type.STRING, description: "2 concise sentences on margins, LTV/CAC, and pricing power." },
          },
          required: ["score", "ratingLabel", "rationale"],
        },
        competitive_moat: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER, description: "Score from 0 to 100." },
            ratingLabel: { type: Type.STRING, description: "Short label: Strong, Moderate, Weak, or Critical." },
            rationale: { type: Type.STRING, description: "2 concise sentences on defensibility vs incumbents." },
          },
          required: ["score", "ratingLabel", "rationale"],
        },
        distribution: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER, description: "Score from 0 to 100." },
            ratingLabel: { type: Type.STRING, description: "Short label: Strong, Moderate, Weak, or Critical." },
            rationale: { type: Type.STRING, description: "2 concise sentences on customer acquisition reality." },
          },
          required: ["score", "ratingLabel", "rationale"],
        },
        feasibility: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER, description: "Score from 0 to 100." },
            ratingLabel: { type: Type.STRING, description: "Short label: Strong, Moderate, Weak, or Critical." },
            rationale: { type: Type.STRING, description: "2 concise sentences on execution difficulty given budget." },
          },
          required: ["score", "ratingLabel", "rationale"],
        },
        regulatory_timing: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER, description: "Score from 0 to 100 where 100 means favorable conditions and low legal risk." },
            ratingLabel: { type: Type.STRING, description: "Short label: Favorable, Neutral, Challenging, or High Risk." },
            rationale: { type: Type.STRING, description: "2 concise sentences on compliance barriers and market timing." },
          },
          required: ["score", "ratingLabel", "rationale"],
        },
      },
      required: [
        "market_demand",
        "unit_economics",
        "competitive_moat",
        "distribution",
        "feasibility",
        "regulatory_timing",
      ],
    },
    financialReality: {
      type: Type.OBJECT,
      properties: {
        timeToFirstRevenue: { type: Type.STRING, description: "Realistic estimate, e.g. 4-8 weeks or 9-14 months." },
        capitalIntensity: { type: Type.STRING, description: "Must be one of: Low, Moderate, High." },
        grossMarginOutlook: { type: Type.STRING, description: "Estimated range, e.g. 68%-78% or 15%-25%." },
        estimatedCacPayback: { type: Type.STRING, description: "Estimated payback window, e.g. 3-6 months." },
        primaryBottleneck: { type: Type.STRING, description: "The single most likely operational or commercial choke point." },
        economicsSummary: { type: Type.STRING, description: "2-3 sentences on cash flow and break-even dynamics." },
      },
      required: [
        "timeToFirstRevenue",
        "capitalIntensity",
        "grossMarginOutlook",
        "estimatedCacPayback",
        "primaryBottleneck",
        "economicsSummary",
      ],
    },
    strengths: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "3-4 concrete commercial strengths.",
    },
    risks: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          severity: { type: Type.STRING, description: "Must be High, Medium, or Low." },
          explanation: { type: Type.STRING },
          mitigation: { type: Type.STRING },
        },
        required: ["title", "severity", "explanation", "mitigation"],
      },
      description: "3-4 key failure modes and how to mitigate them.",
    },
    goToMarket: {
      type: Type.OBJECT,
      properties: {
        idealFirstCustomer: { type: Type.STRING },
        primaryChannel: { type: Type.STRING },
        pricingStrategy: { type: Type.STRING },
      },
      required: ["idealFirstCustomer", "primaryChannel", "pricingStrategy"],
    },
    validationRoadmap: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          timeframe: { type: Type.STRING, description: "e.g. Days 1-14, Days 15-30, Days 31-60, Days 61-90." },
          milestone: { type: Type.STRING },
          successMetric: { type: Type.STRING, description: "Quantifiable go/no-go threshold." },
        },
        required: ["timeframe", "milestone", "successMetric"],
      },
      description: "Exactly 4 concrete validation phases over 90 days.",
    },
    pivotRecommendations: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "2-3 specific strategic adjustments that would materially improve viability.",
    },
  },
  required: [
    "title",
    "sector",
    "businessModelSummary",
    "verdictHeadline",
    "executiveSummary",
    "dimensions",
    "financialReality",
    "strengths",
    "risks",
    "goToMarket",
    "validationRoadmap",
    "pivotRecommendations",
  ],
};

function clampScore(value: unknown): number {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return 50;
  return Math.max(0, Math.min(100, Math.round(num)));
}

function classifyVerdict(score: number): VerdictTier {
  if (score >= 70) return "VIABLE";
  if (score >= 45) return "CONDITIONAL";
  return "HIGH_RISK";
}

async function runWithRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastError = err;
      const status =
        typeof err === "object" && err !== null && "status" in err
          ? Number((err as { status?: unknown }).status)
          : undefined;
      if (attempt < maxRetries && (status === 429 || status === 503 || status === 500)) {
        await new Promise((resolve) => setTimeout(resolve, 750 * (attempt + 1)));
        continue;
      }
      break;
    }
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.post("/api/analyze", async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({
          error:
            "Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.",
        });
      }

      const body = req.body as Partial<BusinessIdeaInput> & {
        previousScore?: number;
        previousTitle?: string;
      };

      const idea = typeof body.idea === "string" ? body.idea.trim() : "";
      if (idea.length < 10) {
        return res.status(400).json({
          error: "Please describe your business idea in at least 10 characters.",
        });
      }
      if (idea.length > 5000) {
        return res.status(400).json({
          error: "Business idea description must be under 5,000 characters.",
        });
      }

      const input: BusinessIdeaInput = {
        idea,
        targetMarket: typeof body.targetMarket === "string" ? body.targetMarket.trim() : "",
        revenueModel: typeof body.revenueModel === "string" ? body.revenueModel.trim() : "",
        budget: typeof body.budget === "string" ? body.budget.trim() : "",
        geography: typeof body.geography === "string" ? body.geography.trim() : "",
        refinementNotes:
          typeof body.refinementNotes === "string" ? body.refinementNotes.trim() : undefined,
      };

      const promptParts = [
        `Evaluate the viability of this business idea and determine whether it can work in the real market:`,
        ``,
        `Business Idea: ${input.idea}`,
        `Target Customer / Market: ${input.targetMarket || "Not specified (infer most realistic segment)"}`,
        `Revenue Model: ${input.revenueModel || "Not specified (infer optimal model)"}`,
        `Starting Capital / Budget: ${input.budget || "Not specified (assume lean/bootstrapped)"}`,
        `Region / Geography: ${input.geography || "Global / Major urban markets"}`,
      ];

      if (input.refinementNotes) {
        promptParts.push(
          ``,
          `Refinement / Stress-Test Scenario Applied: ${input.refinementNotes}`
        );
      }

      const response = await runWithRetry(() =>
        ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: promptParts.join("\n"),
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
            systemInstruction: `You are a candid, seasoned venture analyst and operating CFO conducting real-world business viability due diligence.
Your job is to evaluate any business idea objectively and rate whether it can work or not.
Scoring calibration rules (be honest and unsentimental, never sycophantic):
- 75-92: Clear acute pain point, proven willingness to pay, realistic acquisition path, healthy margins, feasible with stated budget.
- 50-74: Real potential, but hampered by crowded competition, high CAC, thin margins, chicken-and-egg marketplace risk, or execution complexity.
- 15-49: Severe structural flaw, tiny willingness to pay, extreme capital mismatch with budget, fatal regulatory hurdle, or commoditized zero-moat trap.
Evaluate all 6 dimensions independently from 0 to 100. For 'regulatory_timing', 100 means favorable timing and low regulatory friction, while 10 means severe legal/compliance blockade.
Keep every rationale crisp, specific to the actual business model, and grounded in concrete commercial economics.`,
            responseMimeType: "application/json",
            responseSchema: ANALYSIS_RESPONSE_SCHEMA,
          },
        })
      );

      const rawText = response.text?.trim();
      if (!rawText) {
        return res.status(502).json({
          error: "Received an empty evaluation from the analysis engine. Please try again.",
        });
      }

      const parsed = JSON.parse(rawText);

      const dimensionKeys: DimensionScore["key"][] = [
        "market_demand",
        "unit_economics",
        "competitive_moat",
        "distribution",
        "feasibility",
        "regulatory_timing",
      ];

      const dimensions: DimensionScore[] = dimensionKeys.map((key) => {
        const meta = DIMENSION_WEIGHTS[key];
        const rawDim = parsed.dimensions?.[key] ?? {};
        return {
          key,
          name: meta.name,
          weight: meta.weight,
          score: clampScore(rawDim.score),
          ratingLabel: String(rawDim.ratingLabel || "Moderate"),
          rationale: String(rawDim.rationale || ""),
        };
      });

      const overallScore = Math.round(
        dimensions.reduce((sum, dim) => sum + dim.score * dim.weight, 0)
      );

      const verdict = classifyVerdict(overallScore);

      const capitalRaw = String(parsed.financialReality?.capitalIntensity || "Moderate");
      const capitalIntensity =
        capitalRaw === "Low" || capitalRaw === "High" ? capitalRaw : "Moderate";

      const report: BusinessAnalysisReport = {
        id: `vg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        createdAt: new Date().toISOString(),
        input,
        title: String(parsed.title || "Untitled Business Idea"),
        sector: String(parsed.sector || "General Commercial"),
        businessModelSummary: String(parsed.businessModelSummary || ""),
        verdict,
        verdictHeadline: String(parsed.verdictHeadline || ""),
        overallScore,
        executiveSummary: String(parsed.executiveSummary || ""),
        dimensions,
        financialReality: {
          timeToFirstRevenue: String(parsed.financialReality?.timeToFirstRevenue || "Unknown"),
          capitalIntensity,
          grossMarginOutlook: String(parsed.financialReality?.grossMarginOutlook || "Unknown"),
          estimatedCacPayback: String(parsed.financialReality?.estimatedCacPayback || "Unknown"),
          primaryBottleneck: String(parsed.financialReality?.primaryBottleneck || ""),
          economicsSummary: String(parsed.financialReality?.economicsSummary || ""),
        },
        strengths: Array.isArray(parsed.strengths) ? parsed.strengths.map(String) : [],
        risks: Array.isArray(parsed.risks)
          ? parsed.risks.map((r: Record<string, unknown>) => ({
              title: String(r.title || ""),
              severity:
                r.severity === "High" || r.severity === "Low" ? r.severity : "Medium",
              explanation: String(r.explanation || ""),
              mitigation: String(r.mitigation || ""),
            }))
          : [],
        goToMarket: {
          idealFirstCustomer: String(parsed.goToMarket?.idealFirstCustomer || ""),
          primaryChannel: String(parsed.goToMarket?.primaryChannel || ""),
          pricingStrategy: String(parsed.goToMarket?.pricingStrategy || ""),
        },
        validationRoadmap: Array.isArray(parsed.validationRoadmap)
          ? parsed.validationRoadmap.map((m: Record<string, unknown>) => ({
              timeframe: String(m.timeframe || ""),
              milestone: String(m.milestone || ""),
              successMetric: String(m.successMetric || ""),
            }))
          : [],
        pivotRecommendations: Array.isArray(parsed.pivotRecommendations)
          ? parsed.pivotRecommendations.map(String)
          : [],
        previousScore:
          typeof body.previousScore === "number" ? body.previousScore : undefined,
        previousTitle:
          typeof body.previousTitle === "string" ? body.previousTitle : undefined,
      };

      return res.json(report);
    } catch (err: unknown) {
      console.error("Analysis error:", err);
      const message =
        err instanceof Error ? err.message : "Unexpected error analyzing business idea.";
      const status =
        typeof err === "object" && err !== null && "status" in err
          ? Number((err as { status?: unknown }).status) || 500
          : 500;
      return res.status(status >= 400 && status < 600 ? status : 500).json({
        error: message,
      });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("/{*splat}", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`VentureGrade server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
