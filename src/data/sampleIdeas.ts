import type { BusinessIdeaInput } from "../types/analysis";

export interface SampleIdeaPreset {
  id: string;
  label: string;
  summary: string;
  input: BusinessIdeaInput;
}

export const SAMPLE_IDEA_PRESETS: SampleIdeaPreset[] = [
  {
    id: "cold-chain-pharmacy",
    label: "Pharmacy Cold-Chain Monitor",
    summary: "B2B compliance & spoilage alerts",
    input: {
      idea: "A plug-and-play temperature and door-open sensor kit paired with automated FDA/state compliance logging software for independent pharmacies storing biologics, vaccines, and GLP-1 medications. Replaces manual paper clipboards and alerts staff via SMS before inventory spoils.",
      targetMarket: "Independent and regional compounding pharmacies (1-15 locations)",
      revenueModel: "Hardware setup fee + $89/month SaaS per location",
      budget: "Seed ($5k - $50k)",
      geography: "United States",
    },
  },
  {
    id: "neighborhood-tool-rental",
    label: "Peer-to-Peer Tool Rental App",
    summary: "Two-sided local consumer marketplace",
    input: {
      idea: "A mobile marketplace where homeowners rent out power tools, pressure washers, and ladders to neighbors by the day. We handle ID verification, damage deposits, and take a 20% commission on each rental transaction.",
      targetMarket: "Suburban DIY homeowners aged 25-55",
      revenueModel: "Marketplace commission (20% take rate)",
      budget: "Bootstrapped (<$5k)",
      geography: "Single metro launch (Austin, TX)",
    },
  },
  {
    id: "generic-ai-meal-app",
    label: "AI Meal Planner Subscription",
    summary: "Crowded B2C consumer subscription",
    input: {
      idea: "A consumer mobile app that uses AI to generate weekly dinner recipes and grocery lists based on photos of what is inside your fridge, charging $14.99/month after a 7-day free trial.",
      targetMarket: "Busy young professionals and students",
      revenueModel: "Consumer Subscription ($14.99/mo)",
      budget: "Bootstrapped (<$5k)",
      geography: "Global English-speaking markets",
    },
  },
];

export const DIMENSION_RUBRIC = [
  {
    key: "market_demand",
    name: "Market Demand & Urgency",
    weight: 25,
    description: "Severity of the customer problem, existing budget allocation, and purchase urgency.",
  },
  {
    key: "unit_economics",
    name: "Unit Economics & Margin",
    weight: 20,
    description: "Gross margin structure, pricing power, and realistic LTV-to-CAC ratio.",
  },
  {
    key: "competitive_moat",
    name: "Competitive Moat",
    weight: 15,
    description: "Switching costs, proprietary workflow lock-in, and defense against incumbents.",
  },
  {
    key: "distribution",
    name: "Distribution & Acquisition",
    weight: 15,
    description: "Clarity and affordability of reaching the first 100 paying customers.",
  },
  {
    key: "feasibility",
    name: "Operational Feasibility",
    weight: 15,
    description: "Alignment between technical/operational complexity and available starting capital.",
  },
  {
    key: "regulatory_timing",
    name: "Regulatory & Timing Fit",
    weight: 10,
    description: "Legal friction, licensing requirements, and current market readiness.",
  },
];
