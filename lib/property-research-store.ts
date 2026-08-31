"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const STORAGE_KEY = "nc-auction-finder:property-research";

export interface LienEntry {
  id: string;
  label: string;
  amount: number;
  date: string;
}

export interface PropertyResearch {
  payoff: number;
  liens: LienEntry[];
}

type ResearchMap = Record<string, PropertyResearch>;

const EMPTY: ResearchMap = {};
const EMPTY_RESEARCH: PropertyResearch = { payoff: 0, liens: [] };

let memory: ResearchMap | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function read(): ResearchMap {
  if (memory) return memory;
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      memory = EMPTY;
      return memory;
    }
    const parsed = JSON.parse(raw) as ResearchMap;
    memory = parsed && typeof parsed === "object" ? parsed : EMPTY;
    return memory;
  } catch {
    memory = EMPTY;
    return memory;
  }
}

function write(next: ResearchMap) {
  memory = next;
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }
  emit();
}

export function usePropertyResearch(listingId: string) {
  const all = useSyncExternalStore(subscribe, read, () => EMPTY);
  const research = all[listingId] ?? EMPTY_RESEARCH;

  const setPayoff = useCallback(
    (payoff: number) => {
      const current = read();
      const prev = current[listingId] ?? EMPTY_RESEARCH;
      write({ ...current, [listingId]: { ...prev, payoff } });
    },
    [listingId]
  );

  const addLien = useCallback(
    (lien: Omit<LienEntry, "id">) => {
      const current = read();
      const prev = current[listingId] ?? EMPTY_RESEARCH;
      write({
        ...current,
        [listingId]: {
          ...prev,
          liens: [
            ...prev.liens,
            { ...lien, id: crypto.randomUUID() },
          ],
        },
      });
    },
    [listingId]
  );

  const removeLien = useCallback(
    (id: string) => {
      const current = read();
      const prev = current[listingId] ?? EMPTY_RESEARCH;
      write({
        ...current,
        [listingId]: {
          ...prev,
          liens: prev.liens.filter((lien) => lien.id !== id),
        },
      });
    },
    [listingId]
  );

  return useMemo(
    () => ({ research, setPayoff, addLien, removeLien }),
    [addLien, removeLien, research, setPayoff]
  );
}
