"use client";

import { Suspense } from "react";

import { AuctionTable } from "@/components/auction-table";
import { EmptyState } from "@/components/empty-state";
import { FilterBar } from "@/components/filter-bar";
import { LoadingState } from "@/components/loading-state";
import { PageHeader } from "@/components/page-header";
import { getAuctions } from "@/lib/data";
import { useAuctionFilters } from "@/lib/filter-store";
import { filterAuctions } from "@/lib/filters";

function PropertiesContent() {
  const { filters, hydrated, clear } = useAuctionFilters();
  const results = filterAuctions(getAuctions(), filters);

  if (!hydrated) return <LoadingState />;

  return (
    <div className="mx-auto max-w-[1200px] space-y-6">
      <PageHeader
        title="Properties"
        description="All auction properties in the current research set. Includes year built and estimated value when the tax card matches."
      />
      <FilterBar />
      <p className="text-sm text-slate-500">{results.length} properties</p>
      {results.length === 0 ? (
        <EmptyState
          title="No properties found"
          description="Adjust or clear filters to see more of the inventory."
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
        <AuctionTable auctions={results} />
      )}
    </div>
  );
}

export default function PropertiesPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <PropertiesContent />
    </Suspense>
  );
}
