"use client";

import Image from "next/image";
import Link from "next/link";

import { AuctionTypeBadge } from "@/components/auction-type-badge";
import { StatusBadge } from "@/components/status-badge";
import { WatchButton } from "@/components/watch-button";
import {
  formatAuctionDateTime,
  formatCurrency,
  formatRelative,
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
        "group flex gap-4 rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition-colors hover:border-blue-200 hover:bg-slate-50/60",
        compact && "p-2.5"
      )}
    >
      <div
        className={cn(
          "relative shrink-0 overflow-hidden rounded-lg bg-slate-100",
          compact ? "h-16 w-20" : "h-24 w-32 sm:h-28 sm:w-40"
        )}
      >
        <Image
          src={auction.photos[0]}
          alt={auction.address}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          sizes="160px"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="min-w-0 space-y-1.5">
          <p className="truncate font-semibold text-slate-900">
            {auction.address}
          </p>
          <p className="truncate text-sm text-slate-500">
            {auction.city}, {auction.county} County, NC {auction.zip}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <AuctionTypeBadge type={auction.auctionType} />
            {!compact ? (
              <span className="text-xs text-slate-400">
                Last verified {formatRelative(auction.lastVerified)}
              </span>
            ) : null}
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-start gap-1.5 sm:items-end sm:text-right">
          <p className="text-sm font-medium text-slate-900">
            {formatAuctionDateTime(auction.auctionDate)}
          </p>
          <p className="text-sm text-slate-500">
            Starting bid{" "}
            <span className="font-semibold text-slate-900">
              {formatCurrency(auction.startingBid)}
            </span>
          </p>
          <div className="flex items-center gap-1">
            <StatusBadge status={auction.status} />
            <WatchButton auctionId={auction.id} />
          </div>
        </div>
      </div>
    </Link>
  );
}
