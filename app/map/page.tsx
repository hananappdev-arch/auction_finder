"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

import { AuctionMap } from "@/components/auction-map";
import { FilterBar } from "@/components/filter-bar";
import { LoadingState } from "@/components/loading-state";
import { getAuctions } from "@/lib/data";
import { filterAuctions, filtersFromSearchParams } from "@/lib/filters";

function MapContent() {
  const searchParams = useSearchParams();
  const filters = filtersFromSearchParams(searchParams);
  const results = filterAuctions(getAuctions(), filters);

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col lg:h-screen">
      <div className="border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold text-slate-900">Map</h1>
            <p className="text-sm text-slate-500">
              {results.length} auctions across North Carolina
            </p>
          </div>
        </div>
        <FilterBar showSort={false} />
      </div>
      <div className="relative min-h-0 flex-1">
        <AuctionMap auctions={results} className="h-full" />
      </div>
    </div>
  );
}

export default function MapPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <MapContent />
    </Suspense>
  );
}
