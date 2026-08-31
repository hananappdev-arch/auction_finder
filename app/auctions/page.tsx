"use client";

import { Suspense, useState, useSyncExternalStore } from "react";

import { AuctionCard } from "@/components/auction-card";
import { EmptyState } from "@/components/empty-state";
import { FilterBar } from "@/components/filter-bar";
import { FreeAd } from "@/components/free-ad";
import { LoadingState } from "@/components/loading-state";
import { PageHeader } from "@/components/page-header";
import { PaginationBar, PAGE_SIZES } from "@/components/pagination-bar";
import { useAccount } from "@/lib/account-store";
import { getAuctions } from "@/lib/data";
import { useAuctionFilters } from "@/lib/filter-store";
import { filterAuctions, isDefaultFilters } from "@/lib/filters";

const PAGE_SIZE_KEY = "nc-auction-finder:page-size";
const pageSizeListeners = new Set<() => void>();
let pageSizeMemory: number | null = null;

function subscribePageSize(listener: () => void) {
  pageSizeListeners.add(listener);
  return () => pageSizeListeners.delete(listener);
}

function readPageSize(): number {
  if (pageSizeMemory != null) return pageSizeMemory;
  if (typeof window === "undefined") return 25;
  const raw = window.localStorage.getItem(PAGE_SIZE_KEY);
  const n = Number(raw);
  pageSizeMemory = PAGE_SIZES.includes(n as (typeof PAGE_SIZES)[number])
    ? n
    : 25;
  return pageSizeMemory;
}

function writePageSize(size: number) {
  pageSizeMemory = size;
  if (typeof window !== "undefined") {
    window.localStorage.setItem(PAGE_SIZE_KEY, String(size));
  }
  for (const listener of pageSizeListeners) listener();
}

function AuctionsContent() {
  const { filters, hydrated, clear } = useAuctionFilters();
  const { planInfo } = useAccount();
  const results = filterAuctions(getAuctions(), filters);
  const pageSize = useSyncExternalStore(
    subscribePageSize,
    readPageSize,
    () => 25
  );
  const filterKey = JSON.stringify(filters);

  if (!hydrated) return <LoadingState />;

  return (
    <div className="mx-auto max-w-[1100px] space-y-6">
      <PageHeader
        title="Auctions"
        description="Public trustee and county calendars for North Carolina. Filter by county, bid, or year built — filters stay until you clear them."
      />
      <FilterBar />
      {planInfo.ads ? <FreeAd /> : null}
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
        <AuctionPages
          key={`${filterKey}:${pageSize}`}
          results={results}
          pageSize={pageSize}
        />
      )}
    </div>
  );
}

function AuctionPages({
  results,
  pageSize,
}: {
  results: ReturnType<typeof getAuctions>;
  pageSize: number;
}) {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(results.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageItems = results.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  function goToPage(next: number) {
    setPage(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <>
      <PaginationBar
        total={results.length}
        page={currentPage}
        pageSize={pageSize}
        onPageChange={goToPage}
        onPageSizeChange={writePageSize}
      />
      <div className="space-y-3">
        {pageItems.map((auction) => (
          <AuctionCard key={auction.id} auction={auction} />
        ))}
      </div>
      {results.length > pageSize ? (
        <PaginationBar
          total={results.length}
          page={currentPage}
          pageSize={pageSize}
          onPageChange={goToPage}
          onPageSizeChange={writePageSize}
        />
      ) : null}
    </>
  );
}

export default function AuctionsPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <AuctionsContent />
    </Suspense>
  );
}
