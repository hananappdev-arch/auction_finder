import { formatNumber, formatYearBuilt } from "@/lib/format";
import type { Auction } from "@/lib/types";
import { cn } from "@/lib/utils";

export function PropertyFacts({
  auction,
  className,
}: {
  auction: Auction;
  className?: string;
}) {
  const parts: string[] = [];
  if (auction.yearBuilt) parts.push(`Built ${formatYearBuilt(auction.yearBuilt)}`);
  if (auction.beds) parts.push(`${auction.beds} bd`);
  if (auction.baths) parts.push(`${auction.baths} ba`);
  if (auction.sqft) parts.push(`${formatNumber(auction.sqft)} sqft`);
  if (!parts.length && auction.lotSize && auction.lotSize !== "Not published") {
    parts.push(auction.lotSize);
  }
  if (!parts.length) return null;

  return (
    <p className={cn("text-xs text-slate-500", className)}>
      {parts.join(" · ")}
    </p>
  );
}
