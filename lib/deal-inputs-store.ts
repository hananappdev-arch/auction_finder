"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

import {
  defaultDealInputs,
  type DealInputs,
} from "@/lib/deal-calculator";

const STORAGE_KEY = "nc-auction-finder:deal-inputs";

type DealMap = Record<string, DealInputs>;

const EMPTY: DealMap = {};
let memory: DealMap | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function read(): DealMap {
  if (memory) return memory;
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      memory = EMPTY;
      return memory;
    }
    const parsed = JSON.parse(raw) as DealMap;
    memory = parsed && typeof parsed === "object" ? parsed : EMPTY;
    return memory;
  } catch {
    memory = EMPTY;
    return memory;
  }
}

function write(next: DealMap) {
  memory = next;
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }
  emit();
}

export function useDealInputs(listingId: string, openingBid: number) {
  const all = useSyncExternalStore(subscribe, read, () => EMPTY);
  const fallback = useMemo(
    () => defaultDealInputs(openingBid),
    [openingBid]
  );
  const stored = all[listingId];
  const inputs = stored
    ? { ...fallback, ...stored }
    : fallback;

  const setInputs = useCallback(
    (patch: Partial<DealInputs>) => {
      const current = read();
      const base = current[listingId] ?? defaultDealInputs(openingBid);
      write({
        ...current,
        [listingId]: { ...base, ...patch },
      });
    },
    [listingId, openingBid]
  );

  return { inputs, setInputs, isSaved: Boolean(stored) };
}
