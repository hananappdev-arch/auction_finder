"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useAccount } from "@/lib/account-store";
import { DATE_RANGES, RADIUS_OPTIONS } from "@/lib/constants";
import { COUNTIES, getSources } from "@/lib/data";
import { PLAN_ORDER, PLANS, type PlanId } from "@/lib/plans";
import { useSettings } from "@/lib/settings-context";
import type { UserSettings } from "@/lib/types";
import { cn } from "@/lib/utils";

const SECTIONS = [
  { id: "preferences", label: "Preferences" },
  { id: "notifications", label: "Notifications" },
  { id: "sources", label: "Data Sources" },
  { id: "system", label: "System" },
  { id: "account", label: "Account" },
] as const;

type Section = (typeof SECTIONS)[number]["id"];

function SettingRow({
  label,
  description,
  children,
}: {
  label: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 border-b border-slate-100 py-4 last:border-0 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-medium text-slate-900">{label}</p>
        {description ? (
          <p className="mt-0.5 text-sm text-slate-500">{description}</p>
        ) : null}
      </div>
      <div className="sm:w-56">{children}</div>
    </div>
  );
}

function AccountSettings() {
  const { account, signedIn, plan, setPlan, signOut } = useAccount();

  return (
    <>
      {signedIn && account ? (
        <>
          <p>
            Signed in as{" "}
            <span className="font-medium text-slate-900">{account.name}</span>{" "}
            ({account.email}). Identity stays in this browser.
          </p>
          <SettingRow
            label="Plan"
            description="Stripe is not connected. Changing plan only previews Investor/Pro features."
          >
            <Select
              value={plan}
              items={PLAN_ORDER.map((id) => ({
                value: id,
                label: PLANS[id].name,
              }))}
              onValueChange={(value) => {
                if (value) setPlan(String(value) as PlanId);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                {PLAN_ORDER.map((id) => (
                  <SelectItem key={id} value={id}>
                    {PLANS[id].name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </SettingRow>
          <div className="flex flex-wrap gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => signOut()}>
              Sign out
            </Button>
            <Button render={<Link href="/pricing" />} nativeButton={false}>
              Compare plans
            </Button>
          </div>
        </>
      ) : (
        <>
          <p>
            You are on the Free plan as a guest. Sign in to attach a plan to an
            email on this device.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button render={<Link href="/login" />} nativeButton={false}>
              Sign in
            </Button>
            <Button
              render={<Link href="/pricing" />}
              nativeButton={false}
              variant="outline"
            >
              Plans
            </Button>
          </div>
        </>
      )}
    </>
  );
}

export default function SettingsPage() {
  const { settings, saveSettings } = useSettings();
  const [draft, setDraft] = useState<UserSettings | null>(null);
  const [section, setSection] = useState<Section>("preferences");
  const sources = getSources();
  const current = draft ?? settings;

  function patch(update: Partial<UserSettings>) {
    setDraft({ ...current, ...update });
  }

  function save() {
    saveSettings(current);
    setDraft(null);
    toast.success("Preferences saved");
  }

  return (
    <div className="mx-auto max-w-[1100px]">
      <PageHeader
        title="Settings"
        description="Defaults for the Dashboard. Auction page filters are saved separately until you clear them."
      />

      <div className="grid gap-6 lg:grid-cols-[13rem_1fr]">
        <nav className="flex gap-1 overflow-x-auto lg:flex-col">
          {SECTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={cn(
                "rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors",
                section === item.id
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-600 hover:bg-slate-100"
              )}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {section === "preferences" ? (
          <Card className="border border-slate-200 bg-white shadow-sm ring-0">
            <CardHeader className="border-b">
              <CardTitle className="text-sm font-semibold">Preferences</CardTitle>
            </CardHeader>
            <CardContent>
              <SettingRow
                label="Default county"
                description="Dashboard only shows listings in this county (or within the radius below)."
              >
                <Select
                  value={current.defaultCounty}
                  items={[
                    { value: "all", label: "All counties" },
                    ...COUNTIES.map((county) => ({
                      value: county,
                      label: county,
                    })),
                  ]}
                  onValueChange={(value) => {
                    if (value) patch({ defaultCounty: String(value) });
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent alignItemWithTrigger={false}>
                    <SelectItem value="all">All counties</SelectItem>
                    {COUNTIES.map((county) => (
                      <SelectItem key={county} value={county}>
                        {county}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </SettingRow>
              <SettingRow
                label="Search radius"
                description="Distance from the default county seat. Ignored when All counties is selected."
              >
                <Select
                  value={current.searchRadius}
                  items={RADIUS_OPTIONS.map((option) => ({
                    value: option.value,
                    label: option.label,
                  }))}
                  onValueChange={(value) => {
                    if (value) patch({ searchRadius: String(value) });
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent alignItemWithTrigger={false}>
                    {RADIUS_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </SettingRow>
              <SettingRow
                label="Default auction date range"
                description="Dashboard only includes auctions in this window."
              >
                <Select
                  value={current.dateRange}
                  items={DATE_RANGES.map((range) => ({
                    value: range.value,
                    label: range.label,
                  }))}
                  onValueChange={(value) => {
                    if (value) patch({ dateRange: String(value) });
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent alignItemWithTrigger={false}>
                    {DATE_RANGES.map((range) => (
                      <SelectItem key={range.value} value={range.value}>
                        {range.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </SettingRow>
              <SettingRow
                label="Show only online auctions"
                description="Hide courthouse and sheriff sales."
              >
                <Switch
                  checked={current.onlineOnly}
                  onCheckedChange={(checked) => patch({ onlineOnly: checked })}
                />
              </SettingRow>
              <SettingRow
                label="Auto refresh data"
                description="Reload listing status in the background."
              >
                <Switch
                  checked={current.autoRefresh}
                  onCheckedChange={(checked) => patch({ autoRefresh: checked })}
                />
              </SettingRow>
              <div className="pt-4">
                <Button onClick={save}>Save Preferences</Button>
              </div>
            </CardContent>
          </Card>
        ) : null}

        {section === "notifications" ? (
          <Card className="border border-slate-200 bg-white shadow-sm ring-0">
            <CardHeader className="border-b">
              <CardTitle className="text-sm font-semibold">Notifications</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="border-b border-slate-100 py-4 text-sm text-slate-600">
                In-app alerts (Investor and Pro) use the bell in the top-right.
                Watch a listing, or get notified when a new auction is added to
                a city or county. Email delivery is not connected yet.
              </p>
              <SettingRow
                label="Email notifications"
                description="Digest of new auctions matching your defaults."
              >
                <Switch
                  checked={current.emailNotifications}
                  onCheckedChange={(checked) =>
                    patch({ emailNotifications: checked })
                  }
                />
              </SettingRow>
              <SettingRow
                label="Watchlist alerts"
                description="Notify when a watched auction changes date or bid."
              >
                <Switch
                  checked={current.watchlistAlerts}
                  onCheckedChange={(checked) =>
                    patch({ watchlistAlerts: checked })
                  }
                />
              </SettingRow>
              <SettingRow
                label="Status change alerts"
                description="Sold, cancelled, and postponed updates."
              >
                <Switch
                  checked={current.statusChangeAlerts}
                  onCheckedChange={(checked) =>
                    patch({ statusChangeAlerts: checked })
                  }
                />
              </SettingRow>
              <div className="pt-4">
                <Button onClick={save}>Save Preferences</Button>
              </div>
            </CardContent>
          </Card>
        ) : null}

        {section === "sources" ? (
          <Card className="border border-slate-200 bg-white shadow-sm ring-0">
            <CardHeader className="border-b">
              <CardTitle className="text-sm font-semibold">Data Sources</CardTitle>
            </CardHeader>
            <CardContent className="divide-y divide-slate-100">
              <p className="py-3 text-sm text-slate-500">
                Turn a source off to hide its listings from the Dashboard. Auctions,
                Map, and Properties still list the full snapshot unless you filter
                there.
              </p>
              {sources.map((source) => {
                const enabled = !current.disabledSourceIds.includes(source.id);
                return (
                  <div
                    key={source.id}
                    className="flex items-center justify-between py-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {source.name}
                      </p>
                      <p className="text-xs text-slate-500">{source.type}</p>
                    </div>
                    <Switch
                      checked={enabled}
                      onCheckedChange={(checked) => {
                        const next = checked
                          ? current.disabledSourceIds.filter((id) => id !== source.id)
                          : [...current.disabledSourceIds, source.id];
                        patch({ disabledSourceIds: next });
                      }}
                    />
                  </div>
                );
              })}
              <div className="pt-4">
                <Button onClick={save}>Save Preferences</Button>
              </div>
            </CardContent>
          </Card>
        ) : null}

        {section === "system" ? (
          <Card className="border border-slate-200 bg-white shadow-sm ring-0">
            <CardHeader className="border-b">
              <CardTitle className="text-sm font-semibold">System</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 py-4 text-sm text-slate-600">
              <p>Environment: personal / local mock data.</p>
              <p>Last successful source check: 12 minutes ago.</p>
              <p>Scraping, email delivery, and Stripe billing are not enabled yet.</p>
            </CardContent>
          </Card>
        ) : null}

        {section === "account" ? (
          <Card className="border border-slate-200 bg-white shadow-sm ring-0">
            <CardHeader className="border-b">
              <CardTitle className="text-sm font-semibold">Account</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 py-4 text-sm text-slate-600">
              <AccountSettings />
            </CardContent>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
