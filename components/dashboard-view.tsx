"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  CalendarDays,
  Gavel,
  Layers,
  MapPin,
  Sparkles,
  Star,
  TrendingUp,
} from "lucide-react";

import { AuctionCard } from "@/components/auction-card";
import { EmptyState } from "@/components/empty-state";
import { MapPreview } from "@/components/map-preview";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { NotifyButton } from "@/components/notify-button";
import { WatchButton } from "@/components/watch-button";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { KpiCard } from "@/components/kpi-card";
import {
  DATASET_AS_OF,
  getAuctions,
  getDashboardMetrics,
  getRecentlyAdded,
  getRecentlyUpdated,
  getUpcomingFrom,
} from "@/lib/data";
import { formatCurrency, formatRelative } from "@/lib/format";
import { auctionsMatchingPreferences, preferenceSummary } from "@/lib/preferences";
import { useSettings } from "@/lib/settings-context";
import { useWatchlist } from "@/lib/watchlist-context";

function DashboardContent() {
  const { ids } = useWatchlist();
  const { settings } = useSettings();
  const all = getAuctions();
  const pool = useMemo(
    () => auctionsMatchingPreferences(all, settings),
    [all, settings]
  );
  const metrics = getDashboardMetrics(pool, ids);
  const upcoming = getUpcomingFrom(pool, 6);
  const recent = getRecentlyAdded(3, pool);
  const updated = getRecentlyUpdated(4, pool);
  const watched = pool.filter((auction) => ids.includes(auction.id)).slice(0, 4);
  const summary = preferenceSummary(settings);

  return (
    <div className="mx-auto max-w-[1400px] space-y-6">
      <PageHeader
        title="Dashboard"
        description={`Listings that match your Settings: ${summary}. Snapshot as of ${DATASET_AS_OF}.`}
        actions={
          <Link
            href="/settings"
            className={buttonVariants({ variant: "outline" })}
          >
            Edit preferences
          </Link>
        }
      />

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        <KpiCard
          label="Matching listings"
          value={String(metrics.matching)}
          icon={<Layers className="size-4" />}
        />
        <KpiCard
          label="Upcoming Auctions"
          value={String(metrics.upcoming)}
          icon={<Gavel className="size-4" />}
        />
        <KpiCard
          label="This Week"
          value={String(metrics.thisWeek)}
          icon={<CalendarDays className="size-4" />}
        />
        <KpiCard
          label="Watched"
          value={String(metrics.watched)}
          icon={<Star className="size-4" />}
        />
        <KpiCard
          label="New Auctions"
          value={String(metrics.newAuctions)}
          deltaLabel="this week"
          icon={<Sparkles className="size-4" />}
        />
        <KpiCard
          label="Counties in view"
          value={String(metrics.counties)}
          icon={<MapPin className="size-4" />}
        />
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        <KpiCard
          label="Published opening bids"
          value={formatCurrency(metrics.opportunity, true)}
          icon={<TrendingUp className="size-4" />}
        />
      </section>

      {pool.length === 0 ? (
        <EmptyState
          title="No listings match your preferences"
          description="Widen the date range, county, or radius in Settings — or turn off Online only."
          action={
            <Link href="/settings" className={buttonVariants()}>
              Open Settings
            </Link>
          }
        />
      ) : (
        <>
          <section className="grid gap-4 lg:grid-cols-5">
            <Card className="border border-slate-200 bg-white shadow-sm ring-0 lg:col-span-2">
              <CardHeader className="flex-row items-center justify-between border-b py-3">
                <CardTitle className="text-sm font-semibold">Auction Map</CardTitle>
                <Link
                  href="/map"
                  className="text-xs font-medium text-blue-600 hover:text-blue-700"
                >
                  View Full Map
                </Link>
              </CardHeader>
              <CardContent className="p-0">
                <MapPreview auctions={upcoming} className="h-[280px]" />
              </CardContent>
            </Card>

            <Card className="border border-slate-200 bg-white shadow-sm ring-0 lg:col-span-3">
              <CardHeader className="flex-row items-center justify-between border-b py-3">
                <CardTitle className="text-sm font-semibold">Upcoming Auctions</CardTitle>
                <Link
                  href="/auctions"
                  className="text-xs font-medium text-blue-600 hover:text-blue-700"
                >
                  View all
                </Link>
              </CardHeader>
              <CardContent className="space-y-2 pt-3">
                {upcoming.length === 0 ? (
                  <p className="py-8 text-center text-sm text-slate-500">
                    No upcoming sales in this preference window.
                  </p>
                ) : (
                  upcoming.map((auction) => (
                    <AuctionCard key={auction.id} auction={auction} compact />
                  ))
                )}
              </CardContent>
            </Card>
          </section>

          <section className="grid gap-4 lg:grid-cols-3">
            <Card className="border border-slate-200 bg-white shadow-sm ring-0">
              <CardHeader className="flex-row items-center justify-between border-b py-3">
                <CardTitle className="text-sm font-semibold">Recently Added</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 pt-3">
                {recent.map((auction) => (
                  <Link
                    key={auction.id}
                    href={`/auctions/${auction.id}`}
                    className="flex gap-3 rounded-lg p-1 transition-colors hover:bg-slate-50"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-slate-900">
                        {auction.address}
                      </span>
                      <span className="block text-xs text-slate-500">
                        {auction.city} · {formatCurrency(auction.startingBid)}
                      </span>
                      <StatusBadge status={auction.status} />
                    </span>
                  </Link>
                ))}
              </CardContent>
            </Card>

            <Card className="border border-slate-200 bg-white shadow-sm ring-0">
              <CardHeader className="flex-row items-center justify-between border-b py-3">
                <CardTitle className="text-sm font-semibold">Watchlist</CardTitle>
                <Link
                  href="/watchlist"
                  className="text-xs font-medium text-blue-600 hover:text-blue-700"
                >
                  Open
                </Link>
              </CardHeader>
              <CardContent className="space-y-2 pt-3">
                {watched.length === 0 ? (
                  <p className="py-8 text-center text-sm text-slate-500">
                    Nothing watched in this preference window.
                  </p>
                ) : (
                  watched.map((auction) => (
                    <div
                      key={auction.id}
                      className="flex items-center gap-2 rounded-lg p-1 hover:bg-slate-50"
                    >
                      <Link
                        href={`/auctions/${auction.id}`}
                        className="min-w-0 flex-1"
                      >
                        <p className="truncate text-sm font-medium text-slate-900">
                          {auction.address}
                        </p>
                        <p className="text-xs text-slate-500">
                          {auction.city} · {formatCurrency(auction.startingBid)}
                        </p>
                      </Link>
                      <NotifyButton auction={auction} />
                      <WatchButton auctionId={auction.id} />
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card className="border border-slate-200 bg-white shadow-sm ring-0">
              <CardHeader className="border-b py-3">
                <CardTitle className="text-sm font-semibold">Recently Updated</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 pt-3">
                {updated.map((auction) => (
                  <Link
                    key={auction.id}
                    href={`/auctions/${auction.id}`}
                    className="flex items-center justify-between gap-3 rounded-lg p-1 hover:bg-slate-50"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-slate-900">
                        {auction.address}
                      </span>
                      <span className="block text-xs text-slate-500">{auction.city}</span>
                    </span>
                    <span className="shrink-0 text-xs text-slate-400">
                      {formatRelative(auction.lastUpdated)}
                    </span>
                  </Link>
                ))}
              </CardContent>
            </Card>
          </section>
        </>
      )}
    </div>
  );
}

export function DashboardView() {
  return <DashboardContent />;
}
