import { format, formatDistanceToNow, parseISO } from "date-fns";

import type {
  AuctionStatus,
  AuctionType,
  PropertyType,
  ZestimateScope,
} from "@/lib/types";

export function formatCurrency(value: number, compact = false): string {
  if (value === 0) return "Not published";
  return formatMoney(value, compact);
}

export function formatMoney(value: number, compact = false): string {
  if (compact && Math.abs(value) >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(1)}M`;
  }
  if (compact && Math.abs(value) >= 10_000) {
    return `$${(value / 1_000).toFixed(0)}k`;
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatPercent(value: number): string {
  if (!Number.isFinite(value)) return "—";
  return `${(value * 100).toFixed(1)}%`;
}

export function formatParcelDate(value: string): string {
  if (!value) return "—";
  const iso = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? `${value}T12:00:00`
    : value;
  if (/^\d{4}-\d{2}-\d{2}/.test(value)) {
    try {
      return formatAuctionDate(iso);
    } catch {
      return value;
    }
  }
  return value;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

export function estimateSourceLabel(scope: ZestimateScope): string {
  if (scope === "property") {
    return "Implied market from county assessed value and the NCDOR sales-assessment ratio — not a Zestimate";
  }
  if (scope === "zip") {
    return "Typical home value for this ZIP (Zillow ZHVI) — not a property-level Zestimate";
  }
  if (scope === "county") {
    return "Typical home value for this county (Zillow ZHVI) — not a property-level Zestimate";
  }
  return "No public-records estimate available";
}

export function formatAuctionDate(iso: string): string {
  return format(parseISO(iso), "MMM d, yyyy");
}

export function formatAuctionTime(iso: string): string {
  return format(parseISO(iso), "h:mm a");
}

export function formatAuctionDateTime(iso: string): string {
  return format(parseISO(iso), "MMM d, yyyy · h:mm a");
}

export function formatRelative(iso: string): string {
  return formatDistanceToNow(parseISO(iso), { addSuffix: true });
}

export function auctionTypeLabel(type: AuctionType): string {
  const labels: Record<AuctionType, string> = {
    foreclosure: "Foreclosure",
    tax_sale: "Tax Sale",
    sheriff_sale: "Sheriff Sale",
    estate_sale: "Estate Sale",
    online: "Online Auction",
    courthouse: "Courthouse",
  };
  return labels[type];
}

export function statusLabel(status: AuctionStatus): string {
  const labels: Record<AuctionStatus, string> = {
    upcoming: "Upcoming",
    active: "Active",
    sold: "Sold",
    cancelled: "Cancelled",
    postponed: "Postponed",
  };
  return labels[status];
}

export function propertyTypeLabel(type: PropertyType): string {
  const labels: Record<PropertyType, string> = {
    single_family: "Single Family",
    condo: "Condo",
    townhouse: "Townhouse",
    multi_family: "Multi-Family",
    land: "Land",
    commercial: "Commercial",
  };
  return labels[type];
}

export function formatYearBuilt(year: number): string {
  return year ? String(year) : "—";
}
