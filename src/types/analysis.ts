export type VerdictTier = "VIABLE" | "CONDITIONAL" | "HIGH_RISK";

export type CapitalIntensity = "Low" | "Moderate" | "High";

export type RiskSeverity = "High" | "Medium" | "Low";

export interface BusinessIdeaInput {
  idea: string;
  targetMarket: string;
  revenueModel: string;
  budget: string;
  geography: string;
  refinementNotes?: string;
}

export interface DimensionScore {
  key:
    | "market_demand"
    | "unit_economics"
    | "competitive_moat"
    | "distribution"
    | "feasibility"
    | "regulatory_timing";
  name: string;
  weight: number;
  score: number;
  ratingLabel: string;
  rationale: string;
}

export interface RiskItem {
  title: string;
  severity: RiskSeverity;
  explanation: string;
  mitigation: string;
}

export interface ValidationMilestone {
  timeframe: string;
  milestone: string;
  successMetric: string;
}

export interface BusinessAnalysisReport {
  id: string;
  createdAt: string;
  input: BusinessIdeaInput;
  title: string;
  sector: string;
  businessModelSummary: string;
  verdict: VerdictTier;
  verdictHeadline: string;
  overallScore: number;
  executiveSummary: string;
  dimensions: DimensionScore[];
  financialReality: {
    timeToFirstRevenue: string;
    capitalIntensity: CapitalIntensity;
    grossMarginOutlook: string;
    estimatedCacPayback: string;
    primaryBottleneck: string;
    economicsSummary: string;
  };
  strengths: string[];
  risks: RiskItem[];
  goToMarket: {
    idealFirstCustomer: string;
    primaryChannel: string;
    pricingStrategy: string;
  };
  validationRoadmap: ValidationMilestone[];
  pivotRecommendations: string[];
  previousScore?: number;
  previousTitle?: string;
}
