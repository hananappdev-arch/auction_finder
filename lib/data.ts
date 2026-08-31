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
import zhvi from "@/data/zhvi.json";
import type {
  Auction,
  AuctionDocument,
  DataSource,
  FinancialAnalysis,
  HistoryEvent,
  TimelineEvent,
  ZestimateScope,
} from "@/lib/types";

export const NOW = new Date(catalog.generatedAt);
export const DATASET_AS_OF = catalog.asOf;
export const ZHVI_AS_OF = zhvi.asOf;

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
  taxValue?: number;
  landValue?: number;
  improvementValue?: number;
  lastSaleDate?: string;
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
  zestimate?: number;
  zestimateScope?: ZestimateScope;
  zestimateAsOf?: string;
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

const ZHVI_ZIPS = zhvi.zips as Record<string, number>;
const ZHVI_COUNTIES = zhvi.counties as Record<string, number>;

function resolveZestimate(row: RawListing): {
  zestimate: number;
  zestimateScope: ZestimateScope;
  zestimateAsOf: string;
} {
  if (row.zestimateScope === "property" && row.zestimate) {
    return {
      zestimate: row.zestimate,
      zestimateScope: "property",
      zestimateAsOf: row.zestimateAsOf || ZHVI_AS_OF,
    };
  }
  const zipValue = ZHVI_ZIPS[row.zip];
  if (zipValue) {
    return { zestimate: zipValue, zestimateScope: "zip", zestimateAsOf: ZHVI_AS_OF };
  }
  const countyValue = ZHVI_COUNTIES[row.county];
  if (countyValue) {
    return {
      zestimate: countyValue,
      zestimateScope: "county",
      zestimateAsOf: ZHVI_AS_OF,
    };
  }
  return { zestimate: 0, zestimateScope: "none", zestimateAsOf: ZHVI_AS_OF };
}

const STREET_ABBREV: Record<string, string> = {
  Boulevard: "Blvd",
  Street: "St",
  Drive: "Dr",
  Road: "Rd",
  Lane: "Ln",
  Court: "Ct",
  Circle: "Cir",
  Place: "Pl",
  Avenue: "Ave",
  Highway: "Hwy",
  Parkway: "Pkwy",
  Terrace: "Ter",
  Trail: "Trl",
};

export function zillowSearchUrl(address: string, city: string, zip: string): string {
  let street = address.replace(/#/g, " ").replace(/[.,]/g, "");
  for (const [full, short] of Object.entries(STREET_ABBREV)) {
    street = street.replace(new RegExp(`\\b${full}\\b`, "ig"), short);
  }
  const slug = `${street} ${city} NC ${zip}`.replace(/\s+/g, "-");
  return `https://www.zillow.com/homes/${encodeURIComponent(slug)}_rb/`;
}

function financialFromEstimate(
  startingBid: number,
  zestimate: number
): FinancialAnalysis {
  return {
    marketValue: zestimate,
    maxBid: startingBid,
    renovation: 0,
    closingCosts: 0,
    totalInvestment: startingBid,
    estimatedEquity: zestimate && startingBid ? zestimate - startingBid : 0,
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

function historyIso(value: string, fallback: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return `${value}T12:00:00`;
  if (value) return value;
  return fallback;
}

function history(
  listedAt: string,
  sourceName: string,
  bid: number,
  lastSaleDate?: string,
  bookPage?: string
): HistoryEvent[] {
  const bidText =
    bid > 0
      ? `published opening bid ${bid.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })}`
      : "no published opening bid (often posted the morning of sale)";
  const events: HistoryEvent[] = [
    {
      date: listedAt,
      label: "Listed on public trustee calendar",
      detail: `${sourceName} — ${bidText}. Ingested into this research set from the firm or county sale grid.`,
    },
  ];
  if (lastSaleDate) {
    events.push({
      date: historyIso(lastSaleDate, listedAt),
      label: "Last recorded parcel sale",
      detail:
        "Date from the county tax card (NC OneMap). Confirm on county GIS — parcel matches can be wrong. This is not a Zestimate or market value.",
    });
  }
  if (bookPage && bookPage !== "Not published") {
    events.push({
      date: listedAt,
      label: "Deed of trust book/page",
      detail: `${bookPage}. Use this with the trustee to look up the instrument. It is not a published loan balance or payoff amount.`,
    });
  }
  return events.sort(
    (a, b) => parseISO(b.date).getTime() - parseISO(a.date).getTime()
  );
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
    const estimate = resolveZestimate(row);
    return {
      ...row,
      taxValue: row.taxValue ?? 0,
      landValue: row.landValue ?? 0,
      improvementValue: row.improvementValue ?? 0,
      lastSaleDate: row.lastSaleDate ?? "",
      currentBid: row.startingBid || undefined,
      lastVerified: listedAt,
      lastUpdated: listedAt,
      listedAt,
      photos: [],
      financial: financialFromEstimate(row.startingBid, estimate.zestimate),
      timeline: timeline(row.auctionDate, name),
      documents: documents(listedAt, row.originalNoticeUrl, row.spNumber),
      history: history(
        listedAt,
        name,
        row.startingBid,
        row.lastSaleDate,
        row.bookPage
      ),
      status: past ? "upcoming" : row.status,
      watched: false,
      zestimate: estimate.zestimate,
      zestimateScope: estimate.zestimateScope,
      zestimateAsOf: estimate.zestimateAsOf,
      zillowUrl: zillowSearchUrl(row.address, row.city, row.zip),
    };
  }
);

export const COUNTIES = [
  ...new Set(auctions.map((auction) => auction.county)),
].sort((a, b) => a.localeCompare(b));

export const CITIES = [
  ...new Set(auctions.map((auction) => auction.city)),
].sort((a, b) => a.localeCompare(b));

export function citiesForCounty(county: string): string[] {
  if (county === "all") return CITIES;
  return [
    ...new Set(
      auctions
        .filter((auction) => auction.county === county)
        .map((auction) => auction.city)
    ),
  ].sort((a, b) => a.localeCompare(b));
}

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

export function sortByAuctionDate(pool: Auction[]): Auction[] {
  return [...pool].sort(
    (a, b) =>
      parseISO(a.auctionDate).getTime() - parseISO(b.auctionDate).getTime()
  );
}

export function getUpcomingFrom(pool: Auction[], limit = 8): Auction[] {
  return sortByAuctionDate(
    pool.filter(
      (auction) =>
        (auction.status === "upcoming" || auction.status === "active") &&
        parseISO(auction.auctionDate) >= subDays(NOW, 1)
    )
  ).slice(0, limit);
}

export function getUpcomingAuctions(limit = 8): Auction[] {
  return getUpcomingFrom(auctions, limit);
}

export function getRecentlyAdded(limit = 4, pool: Auction[] = auctions): Auction[] {
  return sortByAuctionDate(pool).slice(0, limit);
}

export function getRecentlyUpdated(limit = 5, pool: Auction[] = auctions): Auction[] {
  return getUpcomingFrom(pool, limit);
}

export function getDefaultWatchedIds(): string[] {
  return [];
}

export function getDashboardMetrics(pool: Auction[], watchedIds: string[]) {
  const upcoming = pool.filter(
    (auction) =>
      (auction.status === "upcoming" || auction.status === "active") &&
      parseISO(auction.auctionDate) >= subDays(NOW, 1)
  );
  const weekStart = startOfWeek(NOW, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(NOW, { weekStartsOn: 1 });
  const thisWeek = pool.filter((auction) =>
    isWithinInterval(parseISO(auction.auctionDate), {
      start: weekStart,
      end: weekEnd,
    })
  );
  const newAuctions = pool.filter(
    (auction) => parseISO(auction.listedAt) >= subDays(NOW, 7)
  );
  const publishedBids = upcoming.filter((auction) => auction.startingBid > 0);
  const opportunity = publishedBids.reduce(
    (sum, auction) => sum + auction.startingBid,
    0
  );
  const counties = new Set(pool.map((auction) => auction.county));

  return {
    upcoming: upcoming.length,
    thisWeek: thisWeek.length,
    watched: watchedIds.filter((id) => pool.some((auction) => auction.id === id))
      .length,
    newAuctions: newAuctions.length,
    matching: pool.length,
    counties: counties.size,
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
