"use client";

import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";

import { getAuctions } from "@/lib/data";
import { formatCurrency, statusLabel } from "@/lib/format";
import type { Auction, AuctionStatus } from "@/lib/types";

const STORAGE_KEY = "nc-auction-finder:alerts";
const MAX_ITEMS = 50;

export type AlertKind = "property" | "county" | "city";

export interface AlertRule {
  id: string;
  kind: AlertKind;
  auctionId?: string;
  county?: string;
  city?: string;
  createdAt: string;
}

export interface AlertItem {
  id: string;
  key: string;
  ruleId: string;
  title: string;
  body: string;
  href: string;
  createdAt: string;
  read: boolean;
}

interface PropertySnapshot {
  status: AuctionStatus;
  auctionDate: string;
  startingBid: number;
}

interface AlertState {
  rules: AlertRule[];
  items: AlertItem[];
  seenIds: string[];
  snapshots: Record<string, PropertySnapshot>;
  emittedKeys: string[];
}

const EMPTY: AlertState = {
  rules: [],
  items: [],
  seenIds: [],
  snapshots: {},
  emittedKeys: [],
};

let memory: AlertState | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function snapshotOf(auction: Auction): PropertySnapshot {
  return {
    status: auction.status,
    auctionDate: auction.auctionDate,
    startingBid: auction.startingBid,
  };
}

function read(): AlertState {
  if (memory) return memory;
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      memory = EMPTY;
      return memory;
    }
    const parsed = JSON.parse(raw) as Partial<AlertState>;
    memory = {
      rules: Array.isArray(parsed.rules) ? parsed.rules : [],
      items: Array.isArray(parsed.items) ? parsed.items : [],
      seenIds: Array.isArray(parsed.seenIds) ? parsed.seenIds : [],
      snapshots:
        parsed.snapshots && typeof parsed.snapshots === "object"
          ? parsed.snapshots
          : {},
      emittedKeys: Array.isArray(parsed.emittedKeys) ? parsed.emittedKeys : [],
    };
    return memory;
  } catch {
    memory = EMPTY;
    return memory;
  }
}

function write(next: AlertState) {
  memory = next;
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }
  emit();
}

function matchesArea(auction: Auction, rule: AlertRule): boolean {
  if (rule.kind === "county") return auction.county === rule.county;
  if (rule.kind === "city") return auction.city === rule.city;
  return false;
}

export function ruleLabel(rule: AlertRule, auctions: Auction[]): string {
  if (rule.kind === "property") {
    const listing = auctions.find((row) => row.id === rule.auctionId);
    return listing
      ? listing.address
      : "Watched listing (no longer in snapshot)";
  }
  if (rule.kind === "city") return `New listings in ${rule.city}`;
  return `New listings in ${rule.county} County`;
}

function pushItems(state: AlertState, extra: AlertItem[]): AlertState {
  if (extra.length === 0) return state;
  const emitted = new Set(state.emittedKeys);
  const fresh = extra.filter((item) => !emitted.has(item.key));
  if (fresh.length === 0) return state;
  for (const item of fresh) emitted.add(item.key);
  return {
    ...state,
    items: [...fresh, ...state.items].slice(0, MAX_ITEMS),
    emittedKeys: [...emitted],
  };
}

export function scanAlerts(auctions: Auction[]) {
  let state = read();
  const seen = new Set(state.seenIds);

  if (seen.size === 0) {
    write({
      ...state,
      seenIds: auctions.map((row) => row.id),
    });
    state = read();
  }

  const nextSeen = new Set(state.seenIds);
  const extra: AlertItem[] = [];
  const now = new Date().toISOString();
  const snapshots = { ...state.snapshots };

  for (const auction of auctions) {
    const isNew = !nextSeen.has(auction.id);
    nextSeen.add(auction.id);

    for (const rule of state.rules) {
      if (isNew && matchesArea(auction, rule)) {
        extra.push({
          id: crypto.randomUUID(),
          key: `new:${rule.id}:${auction.id}`,
          ruleId: rule.id,
          title: `New listing in ${rule.kind === "city" ? auction.city : `${auction.county} County`}`,
          body: `${auction.address} · ${formatCurrency(auction.startingBid)}`,
          href: `/auctions/${auction.id}`,
          createdAt: now,
          read: false,
        });
      }

      if (rule.kind === "property" && rule.auctionId === auction.id) {
        const prev = snapshots[auction.id];
        snapshots[auction.id] = snapshotOf(auction);
        if (!prev) continue;
        const changes: string[] = [];
        if (prev.status !== auction.status) {
          changes.push(
            `status ${statusLabel(prev.status)} → ${statusLabel(auction.status)}`
          );
        }
        if (prev.auctionDate !== auction.auctionDate) {
          changes.push("sale date changed");
        }
        if (prev.startingBid !== auction.startingBid) {
          changes.push(
            `bid ${formatCurrency(prev.startingBid)} → ${formatCurrency(auction.startingBid)}`
          );
        }
        if (changes.length > 0) {
          extra.push({
            id: crypto.randomUUID(),
            key: `change:${rule.id}:${auction.id}:${auction.status}:${auction.auctionDate}:${auction.startingBid}`,
            ruleId: rule.id,
            title: auction.address,
            body: changes.join(" · "),
            href: `/auctions/${auction.id}`,
            createdAt: now,
            read: false,
          });
        }
      }
    }
  }

  const next = pushItems(
    {
      ...state,
      seenIds: [...nextSeen],
      snapshots,
    },
    extra
  );
  if (next !== state) write(next);
}

export function useNotifications() {
  const state = useSyncExternalStore(subscribe, read, () => EMPTY);
  const auctions = useMemo(() => getAuctions(), []);

  useEffect(() => {
    scanAlerts(getAuctions());
  }, []);

  const subscribeProperty = useCallback((auction: Auction) => {
    const current = read();
    if (current.rules.some((rule) => rule.auctionId === auction.id)) {
      return;
    }
    const rule: AlertRule = {
      id: crypto.randomUUID(),
      kind: "property",
      auctionId: auction.id,
      createdAt: new Date().toISOString(),
    };
    write({
      ...current,
      rules: [rule, ...current.rules],
      snapshots: {
        ...current.snapshots,
        [auction.id]: snapshotOf(auction),
      },
    });
  }, []);

  const unsubscribeProperty = useCallback((auctionId: string) => {
    const current = read();
    const nextSnapshots = { ...current.snapshots };
    delete nextSnapshots[auctionId];
    write({
      ...current,
      rules: current.rules.filter((rule) => rule.auctionId !== auctionId),
      snapshots: nextSnapshots,
    });
  }, []);

  const subscribeArea = useCallback((input: { county?: string; city?: string }) => {
    const city = input.city?.trim();
    const county = input.county?.trim();
    if (!city && !county) {
      throw new Error("Choose a city or county");
    }
    const current = read();
    const duplicate = current.rules.some((rule) =>
      city
        ? rule.kind === "city" && rule.city === city
        : rule.kind === "county" && rule.county === county
    );
    if (duplicate) {
      throw new Error("You already have this alert");
    }
    const listings = getAuctions().filter((row) =>
      city ? row.city === city : row.county === county
    );
    const rule: AlertRule = {
      id: crypto.randomUUID(),
      kind: city ? "city" : "county",
      city: city || undefined,
      county: city ? undefined : county,
      createdAt: new Date().toISOString(),
    };
    write({
      ...current,
      rules: [rule, ...current.rules],
      seenIds: [...new Set([...current.seenIds, ...listings.map((row) => row.id)])],
    });
    return rule;
  }, []);

  const removeRule = useCallback((id: string) => {
    const current = read();
    const rule = current.rules.find((item) => item.id === id);
    const nextSnapshots = { ...current.snapshots };
    if (rule?.auctionId) delete nextSnapshots[rule.auctionId];
    write({
      ...current,
      rules: current.rules.filter((item) => item.id !== id),
      snapshots: nextSnapshots,
    });
  }, []);

  const markRead = useCallback((id: string) => {
    const current = read();
    write({
      ...current,
      items: current.items.map((item) =>
        item.id === id ? { ...item, read: true } : item
      ),
    });
  }, []);

  const markAllRead = useCallback(() => {
    const current = read();
    write({
      ...current,
      items: current.items.map((item) => ({ ...item, read: true })),
    });
  }, []);

  const dismiss = useCallback((id: string) => {
    const current = read();
    write({
      ...current,
      items: current.items.filter((item) => item.id !== id),
    });
  }, []);

  const isWatchingProperty = useCallback(
    (auctionId: string) =>
      state.rules.some(
        (rule) => rule.kind === "property" && rule.auctionId === auctionId
      ),
    [state.rules]
  );

  const unreadCount = state.items.filter((item) => !item.read).length;

  return {
    rules: state.rules,
    items: state.items,
    unreadCount,
    auctions,
    subscribeProperty,
    unsubscribeProperty,
    subscribeArea,
    removeRule,
    markRead,
    markAllRead,
    dismiss,
    isWatchingProperty,
  };
}
