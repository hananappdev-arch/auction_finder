"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";

import { DEFAULT_SETTINGS } from "@/lib/constants";
import type { UserSettings } from "@/lib/types";

const STORAGE_KEY = "nc-auction-finder:settings";

interface SettingsContextValue {
  settings: UserSettings;
  updateSettings: (patch: Partial<UserSettings>) => void;
  saveSettings: (next: UserSettings) => void;
}

let memory: UserSettings | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function read(): UserSettings {
  if (memory) return memory;
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      memory = DEFAULT_SETTINGS;
      return memory;
    }
    const parsed = JSON.parse(raw) as UserSettings;
    memory = {
      ...DEFAULT_SETTINGS,
      ...parsed,
      disabledSourceIds: Array.isArray(parsed.disabledSourceIds)
        ? parsed.disabledSourceIds
        : [],
    };
    return memory;
  } catch {
    memory = DEFAULT_SETTINGS;
    return memory;
  }
}

function write(next: UserSettings) {
  memory = next;
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }
  emit();
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const settings = useSyncExternalStore(subscribe, read, () => DEFAULT_SETTINGS);

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    write({ ...read(), ...patch });
  }, []);

  const saveSettings = useCallback((next: UserSettings) => {
    write(next);
  }, []);

  const value = useMemo(
    () => ({ settings, updateSettings, saveSettings }),
    [saveSettings, settings, updateSettings]
  );

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useSettings must be used within SettingsProvider");
  }
  return context;
}
