"use client";

import { Suspense } from "react";

import { AuctionCard } from "@/components/auction-card";
import { EmptyState } from "@/components/empty-state";
import { FilterBar } from "@/components/filter-bar";
import { LoadingState } from "@/components/loading-state";
import { PageHeader } from "@/components/page-header";
import { getAuctions } from "@/lib/data";
import { useAuctionFilters } from "@/lib/filter-store";
import { filterAuctions, isDefaultFilters } from "@/lib/filters";

function AuctionsContent() {
  const { filters, hydrated, clear } = useAuctionFilters();
  const results = filterAuctions(getAuctions(), filters);

  if (!hydrated) return <LoadingState />;

  return (
    <div className="mx-auto max-w-[1100px] space-y-6">
      <PageHeader
        title="Auctions"
        description="Public trustee and county calendars for North Carolina. Filter by county, bid, or year built — filters stay until you clear them."
      />
      <FilterBar />
      <p className="text-sm text-slate-500">
        {results.length} listing{results.length === 1 ? "" : "s"}
        {!isDefaultFilters(filters) ? " · filters saved" : ""}
      </p>
      {results.length === 0 ? (
        <EmptyState
          title="No auctions match these filters"
          description="Clear filters or try a different county, date range, or price."
          action={
            <button
              type="button"
              onClick={clear}
              className="text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              Clear filters
            </button>
          }
        />
      ) : (
        <div className="space-y-3">
          {results.map((auction) => (
            <AuctionCard key={auction.id} auction={auction} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function AuctionsPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <AuctionsContent />
    </Suspense>
  );
}
