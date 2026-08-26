"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";

import { getDefaultWatchedIds } from "@/lib/data";

const STORAGE_KEY = "nc-auction-finder:watchlist";

interface WatchlistState {
  ids: string[];
  notes: Record<string, string>;
}

interface WatchlistContextValue extends WatchlistState {
  isWatched: (id: string) => boolean;
  toggleWatch: (id: string) => void;
  setNotes: (id: string, notes: string) => void;
  getNotes: (id: string) => string;
}

const FALLBACK: WatchlistState = {
  ids: getDefaultWatchedIds(),
  notes: {},
};

let memory: WatchlistState | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function read(): WatchlistState {
  if (memory) return memory;
  if (typeof window === "undefined") return FALLBACK;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      memory = FALLBACK;
      return memory;
    }
    const parsed = JSON.parse(raw) as WatchlistState;
    memory = {
      ids: Array.isArray(parsed.ids) ? parsed.ids : FALLBACK.ids,
      notes: parsed.notes ?? {},
    };
    return memory;
  } catch {
    memory = FALLBACK;
    return memory;
  }
}

function write(next: WatchlistState) {
  memory = next;
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }
  emit();
}

const WatchlistContext = createContext<WatchlistContextValue | null>(null);

export function WatchlistProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(subscribe, read, () => FALLBACK);

  const isWatched = useCallback(
    (id: string) => state.ids.includes(id),
    [state.ids]
  );

  const toggleWatch = useCallback((id: string) => {
    const current = read();
    write({
      ...current,
      ids: current.ids.includes(id)
        ? current.ids.filter((value) => value !== id)
        : [...current.ids, id],
    });
  }, []);

  const setNotes = useCallback((id: string, notes: string) => {
    const current = read();
    write({
      ...current,
      notes: { ...current.notes, [id]: notes },
    });
  }, []);

  const getNotes = useCallback(
    (id: string) => state.notes[id] ?? "",
    [state.notes]
  );

  const value = useMemo(
    () => ({
      ids: state.ids,
      notes: state.notes,
      isWatched,
      toggleWatch,
      setNotes,
      getNotes,
    }),
    [getNotes, isWatched, setNotes, state.ids, state.notes, toggleWatch]
  );

  return (
    <WatchlistContext.Provider value={value}>
      {children}
    </WatchlistContext.Provider>
  );
}

export function useWatchlist() {
  const context = useContext(WatchlistContext);
  if (!context) {
    throw new Error("useWatchlist must be used within WatchlistProvider");
  }
  return context;
}
