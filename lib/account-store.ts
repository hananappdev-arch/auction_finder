"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

import { PLANS, type PlanId } from "@/lib/plans";

const STORAGE_KEY = "nc-auction-finder:account";

export interface AccountProfile {
  email: string;
  name: string;
  plan: PlanId;
  createdAt: string;
}

interface AccountState {
  currentEmail: string | null;
  accounts: Record<string, AccountProfile>;
}

const EMPTY: AccountState = { currentEmail: null, accounts: {} };
let memory: AccountState | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function isPlanId(value: unknown): value is PlanId {
  return value === "free" || value === "investor" || value === "pro";
}

function read(): AccountState {
  if (memory) return memory;
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      memory = EMPTY;
      return memory;
    }
    const parsed = JSON.parse(raw) as AccountState;
    const accounts: Record<string, AccountProfile> = {};
    if (parsed.accounts && typeof parsed.accounts === "object") {
      for (const [email, profile] of Object.entries(parsed.accounts)) {
        if (!profile?.email) continue;
        accounts[email.toLowerCase()] = {
          email: profile.email.toLowerCase(),
          name: profile.name || "",
          plan: isPlanId(profile.plan) ? profile.plan : "free",
          createdAt: profile.createdAt || new Date().toISOString(),
        };
      }
    }
    const current =
      parsed.currentEmail && accounts[parsed.currentEmail.toLowerCase()]
        ? parsed.currentEmail.toLowerCase()
        : null;
    memory = { currentEmail: current, accounts };
    return memory;
  } catch {
    memory = EMPTY;
    return memory;
  }
}

function write(next: AccountState) {
  memory = next;
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }
  emit();
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function useAccount() {
  const state = useSyncExternalStore(subscribe, read, () => EMPTY);
  const account = state.currentEmail
    ? state.accounts[state.currentEmail] ?? null
    : null;
  const plan: PlanId = account?.plan ?? "free";

  const signIn = useCallback((email: string, name: string) => {
    const key = normalizeEmail(email);
    if (!key || !key.includes("@")) {
      throw new Error("Enter a valid email address");
    }
    const current = read();
    const existing = current.accounts[key];
    const profile: AccountProfile = existing ?? {
      email: key,
      name: name.trim() || key.split("@")[0],
      plan: "free",
      createdAt: new Date().toISOString(),
    };
    if (name.trim()) profile.name = name.trim();
    write({
      currentEmail: key,
      accounts: { ...current.accounts, [key]: profile },
    });
    return profile;
  }, []);

  const signOut = useCallback(() => {
    const current = read();
    write({ ...current, currentEmail: null });
  }, []);

  const setPlan = useCallback((nextPlan: PlanId) => {
    const current = read();
    if (!current.currentEmail) return;
    const profile = current.accounts[current.currentEmail];
    if (!profile) return;
    write({
      ...current,
      accounts: {
        ...current.accounts,
        [current.currentEmail]: { ...profile, plan: nextPlan },
      },
    });
  }, []);

  const value = useMemo(
    () => ({
      account,
      signedIn: Boolean(account),
      plan,
      planInfo: PLANS[plan],
      signIn,
      signOut,
      setPlan,
    }),
    [account, plan, setPlan, signIn, signOut]
  );

  return value;
}
