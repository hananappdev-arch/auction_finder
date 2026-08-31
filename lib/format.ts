import { format, formatDistanceToNow, parseISO } from "date-fns";

import type {
  Auction,
  AuctionStatus,
  AuctionType,
  PropertyType,
  ZestimateScope,
} from "@/lib/types";

export function formatCurrency(value: number, compact = false): string {
  if (value === 0) return "Not published";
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

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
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

export function zestimateCaption(
  scope: ZestimateScope,
  zip: string,
  county: string,
  asOf: string
): string {
  if (scope === "property") return `This property · ${asOf}`;
  if (scope === "zip") return `Typical home in ZIP ${zip} · ${asOf}`;
  if (scope === "county") return `Typical ${county} County home · ${asOf}`;
  return "No estimate published";
}

export function zestimateLabel(
  auction: Pick<Auction, "zestimate" | "zestimateScope">
): string {
  if (!auction.zestimate || auction.zestimateScope === "none") {
    return "Est. value unavailable";
  }
  return `Est. value ${formatCurrency(auction.zestimate)}`;
}

export function formatYearBuilt(year: number): string {
  return year ? String(year) : "—";
}
