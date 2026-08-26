"use client";

import dynamic from "next/dynamic";

import type { Auction } from "@/lib/types";
import { cn } from "@/lib/utils";

const AuctionMapInner = dynamic(() => import("@/components/auction-map-inner"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full min-h-[240px] items-center justify-center bg-slate-100 text-sm text-slate-500">
      Loading map…
    </div>
  ),
});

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
      <AuctionMapInner auctions={auctions} preview={preview} />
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
  return (
    <AuctionMap auctions={auctions} preview className={className} />
  );
}
