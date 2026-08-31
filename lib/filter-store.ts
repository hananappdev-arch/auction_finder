"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";

import { DEFAULT_FILTERS } from "@/lib/constants";
import {
  filtersEqual,
  filtersFromSearchParams,
  filtersToSearchParams,
  hasFilterParams,
  isDefaultFilters,
} from "@/lib/filters";
import type { AuctionFilters } from "@/lib/types";

const STORAGE_KEY = "nc-auction-finder:filters";

let memory: AuctionFilters | null = null;
/** After Clear, ignore stale URL params until the query string catches up. */
let preferSavedOverUrl = false;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function read(): AuctionFilters {
  if (memory) return memory;
  if (typeof window === "undefined") return DEFAULT_FILTERS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      memory = DEFAULT_FILTERS;
      return memory;
    }
    memory = { ...DEFAULT_FILTERS, ...(JSON.parse(raw) as AuctionFilters) };
    return memory;
  } catch {
    memory = DEFAULT_FILTERS;
    return memory;
  }
}

function write(next: AuctionFilters, source: "user" | "url") {
  memory = next;
  preferSavedOverUrl = source === "user" && isDefaultFilters(next);
  if (typeof window !== "undefined") {
    if (isDefaultFilters(next)) {
      window.localStorage.removeItem(STORAGE_KEY);
    } else {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    }
  }
  emit();
}

export function useHydrated() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
}

export function useSavedFilters(): AuctionFilters {
  return useSyncExternalStore(subscribe, read, () => DEFAULT_FILTERS);
}

export function useAuctionFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const hydrated = useHydrated();
  const saved = useSavedFilters();
  const urlHas = hasFilterParams(searchParams);
  const urlFilters = useMemo(
    () => filtersFromSearchParams(searchParams),
    [searchParams]
  );

  const filters =
    !hydrated || (urlHas && !preferSavedOverUrl) ? urlFilters : saved;

  useEffect(() => {
    if (!hydrated) return;

    if (preferSavedOverUrl) {
      if (urlHas) {
        router.replace("?", { scroll: false });
      }
      return;
    }

    if (urlHas) {
      if (!filtersEqual(urlFilters, saved)) write(urlFilters, "url");
      return;
    }

    if (isDefaultFilters(saved)) return;
    const qs = filtersToSearchParams(saved).toString();
    if (qs !== searchParams.toString()) {
      router.replace(`?${qs}`, { scroll: false });
    }
  }, [hydrated, router, saved, searchParams, urlFilters, urlHas]);

  const persistAndPush = useCallback(
    (next: AuctionFilters) => {
      write(next, "user");
      const qs = filtersToSearchParams(next).toString();
      if (qs !== searchParams.toString()) {
        router.replace(qs ? `?${qs}` : "?", { scroll: false });
      }
    },
    [router, searchParams]
  );

  const update = useCallback(
    (patch: Partial<AuctionFilters>) => {
      persistAndPush({ ...filters, ...patch });
    },
    [filters, persistAndPush]
  );

  const clear = useCallback(() => {
    persistAndPush(DEFAULT_FILTERS);
  }, [persistAndPush]);

  const replace = useCallback(
    (next: AuctionFilters) => {
      persistAndPush({ ...DEFAULT_FILTERS, ...next });
    },
    [persistAndPush]
  );

  return { filters, hydrated, update, clear, replace };
}
