"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

import { AuctionCard } from "@/components/auction-card";
import { EmptyState } from "@/components/empty-state";
import { FilterBar } from "@/components/filter-bar";
import { LoadingState } from "@/components/loading-state";
import { PageHeader } from "@/components/page-header";
import { getAuctions } from "@/lib/data";
import { filterAuctions, filtersFromSearchParams } from "@/lib/filters";

function AuctionsContent() {
  const searchParams = useSearchParams();
  const filters = filtersFromSearchParams(searchParams);
  const results = filterAuctions(getAuctions(), filters);

  return (
    <div className="mx-auto max-w-[1100px] space-y-6">
      <PageHeader
        title="Auctions"
        description="Public trustee and county calendars for North Carolina. Filter Guilford to see Brock & Scott, Hutchens, and Anchor Trustee sales — not a guessed inventory."
      />
      <FilterBar />
      <p className="text-sm text-slate-500">
        {results.length} listing{results.length === 1 ? "" : "s"}
      </p>
      {results.length === 0 ? (
        <EmptyState
          title="No auctions match these filters"
          description="Clear a filter or try a different county, date range, or price."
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
