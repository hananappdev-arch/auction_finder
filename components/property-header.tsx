"use client";

import Link from "next/link";
import { ArrowLeft, ExternalLink, Share2 } from "lucide-react";
import { toast } from "sonner";

import { PropertyFacts } from "@/components/property-facts";
import { StatusBadge } from "@/components/status-badge";
import { WatchButton } from "@/components/watch-button";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatAuctionDateTime, formatCurrency } from "@/lib/format";
import type { Auction } from "@/lib/types";

export function PropertyHeader({ auction }: { auction: Auction }) {
  async function share() {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied to clipboard");
    } catch {
      toast.error("Could not copy link");
    }
  }

  return (
    <div className="mb-6">
      <Link
        href="/auctions"
        className="mb-3 inline-flex items-center gap-1.5 text-sm text-slate-500 transition-colors hover:text-slate-900"
      >
        <ArrowLeft className="size-4" />
        Back to Auctions
      </Link>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              {auction.address}
            </h1>
            <StatusBadge status={auction.status} />
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {auction.city}, {auction.county} County, NC {auction.zip}
          </p>
          <PropertyFacts auction={auction} className="mt-1.5 text-sm" />
          <p className="mt-1.5 text-sm font-medium text-slate-700">
            Auction {formatAuctionDateTime(auction.auctionDate)}
            {auction.zestimate ? (
              <span className="font-normal text-slate-500">
                {" "}
                · Est. {formatCurrency(auction.zestimate)}
              </span>
            ) : null}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <WatchButton auctionId={auction.id} variant="button" />
          <a
            href={auction.zillowUrl}
            target="_blank"
            rel="noreferrer"
            className={buttonVariants({ variant: "outline" })}
          >
            <ExternalLink className="size-4" />
            Zillow
          </a>
          <Button variant="outline" onClick={share}>
            <Share2 className="size-4" />
            Share
          </Button>
        </div>
      </div>
    </div>
  );
}
