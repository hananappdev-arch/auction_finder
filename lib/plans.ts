export type PlanId = "free" | "investor" | "pro";

export type PlanFeature =
  | "avm"
  | "mlsComps"
  | "saleLienHistory"
  | "payoff"
  | "propertyDetails"
  | "alerts";

export interface PlanDefinition {
  id: PlanId;
  name: string;
  tagline: string;
  watchlistLimit: number | null;
  ads: boolean;
  features: Record<PlanFeature, boolean>;
}

export const PLANS: Record<PlanId, PlanDefinition> = {
  free: {
    id: "free",
    name: "Free",
    tagline: "Browse listings and keep a short watchlist.",
    watchlistLimit: 5,
    ads: true,
    features: {
      avm: false,
      mlsComps: false,
      saleLienHistory: false,
      payoff: false,
      propertyDetails: false,
      alerts: false,
    },
  },
  investor: {
    id: "investor",
    name: "Investor",
    tagline: "Full property tabs and in-app estimates.",
    watchlistLimit: null,
    ads: false,
    features: {
      avm: true,
      mlsComps: false,
      saleLienHistory: false,
      payoff: false,
      propertyDetails: true,
      alerts: true,
    },
  },
  pro: {
    id: "pro",
    name: "Pro",
    tagline: "Comps, sale/lien history, and payoff tracking.",
    watchlistLimit: null,
    ads: false,
    features: {
      avm: true,
      mlsComps: true,
      saleLienHistory: true,
      payoff: true,
      propertyDetails: true,
      alerts: true,
    },
  },
};

export const PLAN_ORDER: PlanId[] = ["free", "investor", "pro"];

export function planRank(plan: PlanId): number {
  return PLAN_ORDER.indexOf(plan);
}

export function hasFeature(plan: PlanId, feature: PlanFeature): boolean {
  return PLANS[plan].features[feature];
}

export function watchlistLimit(plan: PlanId): number | null {
  return PLANS[plan].watchlistLimit;
}
