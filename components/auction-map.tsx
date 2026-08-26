"use client";

import { NcOutlineMap } from "@/components/nc-outline-map";
import type { Auction } from "@/lib/types";
import { cn } from "@/lib/utils";

export function AuctionMap({
  auctions,
  preview = false,
  className,
}: {
  auctions: Auction[];
  preview?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("relative h-full min-h-[240px] overflow-hidden", className)}>
      <NcOutlineMap auctions={auctions} interactive={!preview} />
    </div>
  );
}

export function MapPreview({
  auctions,
  className,
}: {
  auctions: Auction[];
  className?: string;
}) {
  return <AuctionMap auctions={auctions} preview className={className} />;
}
