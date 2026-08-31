"use client";

import { useCallback, useSyncExternalStore } from "react";

import {
  AUCTION_TYPES,
  BID_PUBLISHED,
  DATE_RANGES,
  PRICE_RANGES,
  PROPERTY_TYPES,
  TAX_VALUE_RANGES,
  YEAR_BUILT_RANGES,
} from "@/lib/constants";
import { filtersEqual } from "@/lib/filters";
import type { AuctionFilters } from "@/lib/types";

const STORAGE_KEY = "nc-auction-finder:saved-searches";

export interface SavedSearch {
  id: string;
  name: string;
  filters: AuctionFilters;
  savedAt: string;
}

const EMPTY: SavedSearch[] = [];
let memory: SavedSearch[] | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function read(): SavedSearch[] {
  if (memory) return memory;
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      memory = EMPTY;
      return memory;
    }
    const parsed = JSON.parse(raw) as SavedSearch[];
    memory = Array.isArray(parsed) ? parsed : EMPTY;
    return memory;
  } catch {
    memory = EMPTY;
    return memory;
  }
}

function write(next: SavedSearch[]) {
  memory = next;
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }
  emit();
}

function labelOf(
  value: string,
  list: readonly { value: string; label: string }[]
): string {
  return list.find((item) => item.value === value)?.label ?? value;
}

export function describeFilters(filters: AuctionFilters): string {
  const parts: string[] = [];
  if (filters.q) parts.push(`“${filters.q}”`);
  if (filters.county !== "all") parts.push(filters.county);
  if (filters.city !== "all") parts.push(filters.city);
  if (filters.auctionType !== "all") {
    parts.push(labelOf(filters.auctionType, AUCTION_TYPES));
  }
  if (filters.date !== "all") parts.push(labelOf(filters.date, DATE_RANGES));
  if (filters.price !== "all") parts.push(labelOf(filters.price, PRICE_RANGES));
  if (filters.yearBuilt !== "all") {
    parts.push(labelOf(filters.yearBuilt, YEAR_BUILT_RANGES));
  }
  if (filters.propertyType !== "all") {
    parts.push(labelOf(filters.propertyType, PROPERTY_TYPES));
  }
  if (filters.bidPublished !== "all") {
    parts.push(labelOf(filters.bidPublished, BID_PUBLISHED));
  }
  if (filters.tax !== "all") parts.push(labelOf(filters.tax, TAX_VALUE_RANGES));
  return parts.join(" · ") || "All listings";
}

export function useSavedSearches() {
  const searches = useSyncExternalStore(subscribe, read, () => EMPTY);

  const save = useCallback((name: string, filters: AuctionFilters) => {
    const trimmed = name.trim() || describeFilters(filters);
    const current = read();
    const existing = current.find((search) =>
      filtersEqual(search.filters, filters)
    );
    const entry: SavedSearch = {
      id: existing?.id ?? crypto.randomUUID(),
      name: trimmed,
      filters,
      savedAt: new Date().toISOString(),
    };
    write(
      existing
        ? current.map((search) => (search.id === existing.id ? entry : search))
        : [entry, ...current]
    );
    return entry;
  }, []);

  const remove = useCallback((id: string) => {
    write(read().filter((search) => search.id !== id));
  }, []);

  const match = useCallback(
    (filters: AuctionFilters) =>
      searches.find((search) => filtersEqual(search.filters, filters)) ?? null,
    [searches]
  );

  return { searches, save, remove, match };
}
