import {
  addDays,
  endOfWeek,
  format,
  isAfter,
  isBefore,
  isWithinInterval,
  parseISO,
  startOfWeek,
  subDays,
} from "date-fns";

import catalog from "@/data/sales.json";
import { NEAR_ME_COUNTIES } from "@/lib/constants";
import type {
  Auction,
  AuctionDocument,
  DataSource,
  FinancialAnalysis,
  HistoryEvent,
  TimelineEvent,
} from "@/lib/types";

export const NOW = new Date(catalog.generatedAt);
export const DATASET_AS_OF = catalog.asOf;

interface RawListing {
  id: string;
  address: string;
  city: string;
  county: string;
  zip: string;
  lat: number;
  lng: number;
  auctionType: Auction["auctionType"];
  status: Auction["status"];
  auctionDate: string;
  startingBid: number;
  deposit: number;
  location: string;
  propertyType: Auction["propertyType"];
  beds: number;
  baths: number;
  sqft: number;
  lotSize: string;
  yearBuilt: number;
  zoning: string;
  parcelId: string;
  caseNumber?: string;
  spNumber?: string;
  bookPage?: string;
  photos: string[];
  sourceId: string;
  notes: string;
  occupancy: string;
  condition: string;
  originalNoticeUrl: string;
  watched: boolean;
}

interface RawSource {
  id: string;
  name: string;
  type: DataSource["type"];
  status: DataSource["status"];
  url: string;
  enabled: boolean;
  errors: number;
  listings: number;
  notes?: string;
}

function unpublishedFinancial(startingBid: number): FinancialAnalysis {
  return {
    marketValue: 0,
    maxBid: startingBid,
    renovation: 0,
    closingCosts: 0,
    totalInvestment: startingBid,
    estimatedEquity: 0,
    estimatedProfit: 0,
  };
}

function timeline(auctionDate: string, sourceName: string): TimelineEvent[] {
  const d = parseISO(auctionDate);
  return [
    {
      date: subDays(d, 21).toISOString(),
      title: "Notice of sale",
      description: `Substitute trustee or commissioner published a foreclosure sale notice (${sourceName}).`,
    },
    {
      date: auctionDate,
      title: "Scheduled auction",
      description:
        "Confirm time and opening bid with the trustee the morning of sale. NC sales are subject to a 10-day upset bid period.",
    },
  ];
}

function documents(listedAt: string, url: string, sp?: string): AuctionDocument[] {
  const docs: AuctionDocument[] = [
    { name: "Trustee sale listing", type: "HTML", date: listedAt },
  ];
  if (sp) {
    docs.push({ name: `Special proceeding ${sp}`, type: "Case", date: listedAt });
  }
  if (url) {
    docs.push({ name: "Original source", type: "URL", date: listedAt });
  }
  return docs;
}

function history(listedAt: string, sourceName: string, bid: number): HistoryEvent[] {
  const bidText =
    bid > 0
      ? `published opening bid ${bid.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })}`
      : "no published opening bid (often posted the morning of sale)";
  return [
    {
      date: listedAt,
      label: "Ingested from public calendar",
      detail: `${sourceName} — ${bidText}.`,
    },
  ];
}

export const sources: DataSource[] = (catalog.sources as RawSource[]).map(
  (source) => ({
    ...source,
    lastCheck: catalog.generatedAt,
  })
);

const sourceName = (id: string) =>
  sources.find((source) => source.id === id)?.name ?? "Public sale calendar";

export const auctions: Auction[] = (catalog.listings as RawListing[]).map(
  (row) => {
    const listedAt = catalog.generatedAt;
    const name = sourceName(row.sourceId);
    const past = parseISO(row.auctionDate) < NOW;
    return {
      ...row,
      currentBid: row.startingBid || undefined,
      lastVerified: listedAt,
      lastUpdated: listedAt,
      listedAt,
      photos: [],
      financial: unpublishedFinancial(row.startingBid),
      timeline: timeline(row.auctionDate, name),
      documents: documents(listedAt, row.originalNoticeUrl, row.spNumber),
      history: history(listedAt, name, row.startingBid),
      status: past ? "upcoming" : row.status,
      watched: false,
    };
  }
);

export const COUNTIES = [
  ...new Set(auctions.map((auction) => auction.county)),
].sort((a, b) => a.localeCompare(b));

export const CITIES = [
  ...new Set(auctions.map((auction) => auction.city)),
].sort((a, b) => a.localeCompare(b));

export function getAuctions(): Auction[] {
  return auctions;
}

export function getAuctionById(id: string): Auction | undefined {
  return auctions.find((auction) => auction.id === id);
}

export function getSources(): DataSource[] {
  return sources;
}

export function getSourceById(id: string): DataSource | undefined {
  return sources.find((source) => source.id === id);
}

export function getUpcomingAuctions(limit = 8): Auction[] {
  return auctions
    .filter(
      (auction) =>
        (auction.status === "upcoming" || auction.status === "active") &&
        parseISO(auction.auctionDate) >= subDays(NOW, 1)
    )
    .sort(
      (a, b) =>
        parseISO(a.auctionDate).getTime() - parseISO(b.auctionDate).getTime()
    )
    .slice(0, limit);
}

export function getRecentlyAdded(limit = 4): Auction[] {
  return [...auctions]
    .sort(
      (a, b) => parseISO(a.auctionDate).getTime() - parseISO(b.auctionDate).getTime()
    )
    .slice(0, limit);
}

export function getRecentlyUpdated(limit = 5): Auction[] {
  return getUpcomingAuctions(limit);
}

export function getDefaultWatchedIds(): string[] {
  return [];
}

export function getDashboardMetrics(watchedIds: string[]) {
  const upcoming = auctions.filter(
    (auction) =>
      (auction.status === "upcoming" || auction.status === "active") &&
      parseISO(auction.auctionDate) >= subDays(NOW, 1)
  );
  const weekStart = startOfWeek(NOW, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(NOW, { weekStartsOn: 1 });
  const thisWeek = auctions.filter((auction) =>
    isWithinInterval(parseISO(auction.auctionDate), {
      start: weekStart,
      end: weekEnd,
    })
  );
  const newAuctions = auctions.filter(
    (auction) => parseISO(auction.listedAt) >= subDays(NOW, 7)
  );
  const nearMe = upcoming.filter((auction) =>
    NEAR_ME_COUNTIES.includes(auction.county)
  );
  const publishedBids = upcoming.filter((auction) => auction.startingBid > 0);
  const opportunity = publishedBids.reduce(
    (sum, auction) => sum + auction.startingBid,
    0
  );

  return {
    upcoming: upcoming.length,
    thisWeek: thisWeek.length,
    watched: watchedIds.length,
    newAuctions: newAuctions.length,
    nearMe: nearMe.length,
    opportunity,
    publishedBidCount: publishedBids.length,
  };
}

export function getAnalyticsData() {
  const total = auctions.length;
  const sold = auctions.filter((auction) => auction.status === "sold").length;
  const cancelled = auctions.filter(
    (auction) => auction.status === "cancelled"
  ).length;
  const withBid = auctions.filter((auction) => auction.startingBid > 0);
  const avgBid = withBid.length
    ? Math.round(
        withBid.reduce((sum, auction) => sum + auction.startingBid, 0) /
          withBid.length
      )
    : 0;

  const byType = [
    { type: "Foreclosure", value: auctions.filter((a) => a.auctionType === "foreclosure").length },
    { type: "Tax Sale", value: auctions.filter((a) => a.auctionType === "tax_sale").length },
    { type: "Sheriff Sale", value: auctions.filter((a) => a.auctionType === "sheriff_sale").length },
    { type: "Estate Sale", value: auctions.filter((a) => a.auctionType === "estate_sale").length },
    { type: "Online", value: auctions.filter((a) => a.auctionType === "online").length },
    { type: "Courthouse", value: auctions.filter((a) => a.auctionType === "courthouse").length },
  ].filter((row) => row.value > 0);

  const countyMap = new Map<string, number>();
  for (const auction of auctions) {
    countyMap.set(auction.county, (countyMap.get(auction.county) ?? 0) + 1);
  }
  const byCounty = [...countyMap.entries()]
    .map(([county, value]) => ({ county, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 12);

  const monthMap = new Map<string, number>();
  for (const auction of auctions) {
    const key = format(parseISO(auction.auctionDate), "MMM yyyy");
    monthMap.set(key, (monthMap.get(key) ?? 0) + 1);
  }
  const trend = [...monthMap.entries()].map(([month, count]) => ({
    month,
    auctions: count,
    sold: 0,
  }));

  return {
    total,
    sold,
    cancelled,
    avgBid,
    cancellationRate: total ? Math.round((cancelled / total) * 1000) / 10 : 0,
    byType,
    byCounty,
    trend,
  };
}

export function isUpcomingStatus(status: Auction["status"]): boolean {
  return status === "upcoming" || status === "active";
}

export function isInDateRange(isoDate: string, range: string): boolean {
  const date = parseISO(isoDate);
  if (range === "upcoming") {
    return isAfter(date, subDays(NOW, 1));
  }
  if (range === "this-week") {
    return isWithinInterval(date, {
      start: startOfWeek(NOW, { weekStartsOn: 1 }),
      end: endOfWeek(NOW, { weekStartsOn: 1 }),
    });
  }
  if (range === "this-month") {
    return date.getMonth() === NOW.getMonth() && date.getFullYear() === NOW.getFullYear();
  }
  if (range === "next-30") {
    return isAfter(date, subDays(NOW, 1)) && isBefore(date, addDays(NOW, 31));
  }
  if (range === "past") {
    return isBefore(date, NOW);
  }
  return true;
}
