import { parseISO } from "date-fns";

import { DEFAULT_FILTERS } from "@/lib/constants";
import { isInDateRange } from "@/lib/data";
import type { Auction, AuctionFilters } from "@/lib/types";

export function matchesYearBuilt(yearBuilt: number, range: string): boolean {
  if (range === "unknown") return !yearBuilt;
  if (!yearBuilt) return false;
  if (range === "pre-1960") return yearBuilt < 1960;
  if (range === "1960-1979") return yearBuilt >= 1960 && yearBuilt <= 1979;
  if (range === "1980-1999") return yearBuilt >= 1980 && yearBuilt <= 1999;
  if (range === "2000-2009") return yearBuilt >= 2000 && yearBuilt <= 2009;
  if (range === "2010-plus") return yearBuilt >= 2010;
  return true;
}

export function filtersFromSearchParams(
  params: URLSearchParams
): AuctionFilters {
  return {
    q: params.get("q") ?? DEFAULT_FILTERS.q,
    county: params.get("county") ?? DEFAULT_FILTERS.county,
    city: params.get("city") ?? DEFAULT_FILTERS.city,
    auctionType: params.get("type") ?? DEFAULT_FILTERS.auctionType,
    date: params.get("date") ?? DEFAULT_FILTERS.date,
    price: params.get("price") ?? DEFAULT_FILTERS.price,
    propertyType: params.get("property") ?? DEFAULT_FILTERS.propertyType,
    yearBuilt: params.get("year") ?? DEFAULT_FILTERS.yearBuilt,
    bidPublished: params.get("bid") ?? DEFAULT_FILTERS.bidPublished,
    tax: params.get("tax") ?? DEFAULT_FILTERS.tax,
    sort: params.get("sort") ?? DEFAULT_FILTERS.sort,
  };
}

export function filtersToSearchParams(filters: AuctionFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.county !== "all") params.set("county", filters.county);
  if (filters.city !== "all") params.set("city", filters.city);
  if (filters.auctionType !== "all") params.set("type", filters.auctionType);
  if (filters.date !== "all") params.set("date", filters.date);
  if (filters.price !== "all") params.set("price", filters.price);
  if (filters.propertyType !== "all") params.set("property", filters.propertyType);
  if (filters.yearBuilt !== "all") params.set("year", filters.yearBuilt);
  if (filters.bidPublished !== "all") params.set("bid", filters.bidPublished);
  if (filters.tax !== "all") params.set("tax", filters.tax);
  if (filters.sort !== "date-asc") params.set("sort", filters.sort);
  return params;
}

export function filterAuctions(
  auctions: Auction[],
  filters: AuctionFilters
): Auction[] {
  const query = filters.q.trim().toLowerCase();

  const filtered = auctions.filter((auction) => {
    if (query) {
      const haystack = [
        auction.address,
        auction.city,
        auction.county,
        auction.zip,
        auction.parcelId,
        auction.yearBuilt ? String(auction.yearBuilt) : "",
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    if (filters.county !== "all" && auction.county !== filters.county) {
      return false;
    }
    if (filters.city !== "all" && auction.city !== filters.city) {
      return false;
    }
    if (
      filters.auctionType !== "all" &&
      auction.auctionType !== filters.auctionType
    ) {
      return false;
    }
    if (filters.propertyType !== "all" && auction.propertyType !== filters.propertyType) {
      return false;
    }
    if (filters.date !== "all" && !isInDateRange(auction.auctionDate, filters.date)) {
      return false;
    }
    if (filters.price !== "all") {
      const bid = auction.startingBid;
      if (!bid) return false;
      if (filters.price === "0-100" && bid >= 100000) return false;
      if (filters.price === "100-250" && (bid < 100000 || bid >= 250000)) {
        return false;
      }
      if (filters.price === "250-500" && (bid < 250000 || bid >= 500000)) {
        return false;
      }
      if (filters.price === "500-plus" && bid < 500000) return false;
    }
    if (filters.yearBuilt !== "all" && !matchesYearBuilt(auction.yearBuilt, filters.yearBuilt)) {
      return false;
    }
    if (filters.bidPublished === "published" && !(auction.startingBid > 0)) {
      return false;
    }
    if (filters.bidPublished === "unpublished" && auction.startingBid > 0) {
      return false;
    }
    if (filters.tax !== "all") {
      const tax = auction.taxValue;
      if (!tax) return false;
      if (filters.tax === "0-100" && tax >= 100000) return false;
      if (filters.tax === "100-250" && (tax < 100000 || tax >= 250000)) {
        return false;
      }
      if (filters.tax === "250-500" && (tax < 250000 || tax >= 500000)) {
        return false;
      }
      if (filters.tax === "500-plus" && tax < 500000) return false;
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (filters.sort === "date-desc") {
      return parseISO(b.auctionDate).getTime() - parseISO(a.auctionDate).getTime();
    }
    if (filters.sort === "price-asc") return a.startingBid - b.startingBid;
    if (filters.sort === "price-desc") return b.startingBid - a.startingBid;
    if (filters.sort === "year-desc") return (b.yearBuilt || 0) - (a.yearBuilt || 0);
    if (filters.sort === "year-asc") {
      const ay = a.yearBuilt || 9999;
      const by = b.yearBuilt || 9999;
      return ay - by;
    }
    if (filters.sort === "verified") {
      return parseISO(b.lastVerified).getTime() - parseISO(a.lastVerified).getTime();
    }
    return parseISO(a.auctionDate).getTime() - parseISO(b.auctionDate).getTime();
  });
}

export function countActiveFilters(filters: AuctionFilters): number {
  let count = 0;
  if (filters.q) count += 1;
  if (filters.county !== "all") count += 1;
  if (filters.city !== "all") count += 1;
  if (filters.auctionType !== "all") count += 1;
  if (filters.date !== "all") count += 1;
  if (filters.price !== "all") count += 1;
  if (filters.propertyType !== "all") count += 1;
  if (filters.yearBuilt !== "all") count += 1;
  if (filters.bidPublished !== "all") count += 1;
  if (filters.tax !== "all") count += 1;
  return count;
}

export function hasFilterParams(params: URLSearchParams): boolean {
  return (
    params.has("q") ||
    params.has("county") ||
    params.has("city") ||
    params.has("type") ||
    params.has("date") ||
    params.has("price") ||
    params.has("property") ||
    params.has("year") ||
    params.has("bid") ||
    params.has("tax") ||
    params.has("sort")
  );
}

export function filtersEqual(a: AuctionFilters, b: AuctionFilters): boolean {
  return (
    a.q === b.q &&
    a.county === b.county &&
    a.city === b.city &&
    a.auctionType === b.auctionType &&
    a.date === b.date &&
    a.price === b.price &&
    a.propertyType === b.propertyType &&
    a.yearBuilt === b.yearBuilt &&
    a.bidPublished === b.bidPublished &&
    a.tax === b.tax &&
    a.sort === b.sort
  );
}

export function isDefaultFilters(filters: AuctionFilters): boolean {
  return filtersEqual(filters, DEFAULT_FILTERS);
}
