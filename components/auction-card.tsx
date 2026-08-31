"use client";

import Link from "next/link";

import { AuctionTypeBadge } from "@/components/auction-type-badge";
import { PropertyFacts } from "@/components/property-facts";
import { PropertyImage } from "@/components/property-image";
import { StatusBadge } from "@/components/status-badge";
import { NotifyButton } from "@/components/notify-button";
import { WatchButton } from "@/components/watch-button";
import {
  formatAuctionDateTime,
  formatCurrency,
} from "@/lib/format";
import type { Auction } from "@/lib/types";
import { cn } from "@/lib/utils";

export function AuctionCard({
  auction,
  compact = false,
}: {
  auction: Auction;
  compact?: boolean;
}) {
  return (
    <Link
      href={`/auctions/${auction.id}`}
      className={cn(
        "group flex gap-4 rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition hover:border-blue-300 hover:shadow-md",
        compact && "p-2.5"
      )}
    >
      <PropertyImage
        src={auction.photos[0]}
        alt=""
        className={cn(
          "shrink-0 rounded-lg",
          compact ? "h-16 w-20" : "h-24 w-32 sm:h-28 sm:w-40"
        )}
        iconClassName={compact ? "size-5" : "size-7"}
      />
      <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="min-w-0 space-y-1">
          <p className="truncate font-semibold tracking-tight text-slate-900">
            {auction.address}
          </p>
          <p className="truncate text-sm text-slate-500">
            {auction.city}, {auction.county} County · {auction.zip}
          </p>
          <PropertyFacts auction={auction} />
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <AuctionTypeBadge type={auction.auctionType} />
            <StatusBadge status={auction.status} />
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-start gap-1 sm:items-end sm:text-right">
          <p className="text-sm font-medium text-slate-900">
            {formatAuctionDateTime(auction.auctionDate)}
          </p>
          <p className="text-sm text-slate-500">
            Opening bid{" "}
            <span className="font-semibold text-slate-900">
              {formatCurrency(auction.startingBid)}
            </span>
          </p>
          <div className="flex items-center gap-0.5">
            <NotifyButton auction={auction} />
            <WatchButton auctionId={auction.id} />
          </div>
        </div>
      </div>
    </Link>
  );
}
