"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

import { AuctionTable } from "@/components/auction-table";
import { EmptyState } from "@/components/empty-state";
import { FilterBar } from "@/components/filter-bar";
import { LoadingState } from "@/components/loading-state";
import { PageHeader } from "@/components/page-header";
import { getAuctions } from "@/lib/data";
import { filterAuctions, filtersFromSearchParams } from "@/lib/filters";

function PropertiesContent() {
  const searchParams = useSearchParams();
  const filters = filtersFromSearchParams(searchParams);
  const results = filterAuctions(getAuctions(), filters);

  return (
    <div className="mx-auto max-w-[1200px] space-y-6">
      <PageHeader
        title="Properties"
        description="All auction properties in the current research set."
      />
      <FilterBar />
      <p className="text-sm text-slate-500">{results.length} properties</p>
      {results.length === 0 ? (
        <EmptyState
          title="No properties found"
          description="Adjust filters to see more of the inventory."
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
