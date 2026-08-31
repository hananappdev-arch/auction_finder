"use client";

import Link from "next/link";
import { useState } from "react";
import { Bell, Lock, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAccount } from "@/lib/account-store";
import { COUNTIES, citiesForCounty } from "@/lib/data";
import { formatRelative } from "@/lib/format";
import {
  ruleLabel,
  useNotifications,
} from "@/lib/notification-store";
import { hasFeature } from "@/lib/plans";
import { cn } from "@/lib/utils";

export function NotificationBell() {
  const { plan, signedIn } = useAccount();
  const allowed = hasFeature(plan, "alerts");
  const {
    rules,
    items,
    unreadCount,
    auctions,
    subscribeArea,
    removeRule,
    markRead,
    markAllRead,
    dismiss,
  } = useNotifications();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"inbox" | "alerts">("inbox");
  const [county, setCounty] = useState("all");
  const [city, setCity] = useState("all");
  const cityOptions = citiesForCounty(county);

  function addAreaAlert() {
    try {
      const rule = subscribeArea({
        county: county === "all" ? undefined : county,
        city: city === "all" ? undefined : city,
      });
      toast.success(
        rule.kind === "city"
          ? `Alerting for new listings in ${rule.city}`
          : `Alerting for new listings in ${rule.county} County`
      );
      setTab("alerts");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not add alert");
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="relative"
            aria-label="Notifications"
          />
        }
      >
        <Bell className="size-4" />
        {allowed && unreadCount > 0 ? (
          <span className="absolute top-1 right-1 flex size-4 items-center justify-center rounded-full bg-blue-600 text-[10px] font-semibold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        ) : null}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[22.5rem] p-0">
        <div className="flex items-start justify-between gap-2 border-b border-slate-100 px-3 py-2.5">
          <PopoverHeader>
            <PopoverTitle>Notifications</PopoverTitle>
            <PopoverDescription>
              {allowed
                ? "In this browser. Email delivery is not connected yet."
                : "Investor and Pro can watch a listing or new auctions in a city or county."}
            </PopoverDescription>
          </PopoverHeader>
        </div>

        {!allowed ? (
          <div className="space-y-3 p-3">
            <p className="flex items-start gap-2 text-sm text-slate-600">
              <Lock className="mt-0.5 size-4 shrink-0 text-slate-400" />
              Upgrade to set property alerts or be notified when a new listing
              appears in a city or county.
            </p>
            <Link
              href={signedIn ? "/pricing" : "/login?next=/pricing"}
              className={buttonVariants({ size: "sm", className: "w-full" })}
              onClick={() => setOpen(false)}
            >
              {signedIn ? "View plans" : "Sign in to choose a plan"}
            </Link>
          </div>
        ) : (
          <>
            <div className="flex gap-1 border-b border-slate-100 px-2 py-1.5">
              <button
                type="button"
                className={cn(
                  "flex-1 rounded-md px-2 py-1 text-xs font-medium",
                  tab === "inbox"
                    ? "bg-slate-100 text-slate-900"
                    : "text-slate-500 hover:text-slate-800"
                )}
                onClick={() => setTab("inbox")}
              >
                Inbox{unreadCount > 0 ? ` (${unreadCount})` : ""}
              </button>
              <button
                type="button"
                className={cn(
                  "flex-1 rounded-md px-2 py-1 text-xs font-medium",
                  tab === "alerts"
                    ? "bg-slate-100 text-slate-900"
                    : "text-slate-500 hover:text-slate-800"
                )}
                onClick={() => setTab("alerts")}
              >
                Alerts{rules.length > 0 ? ` (${rules.length})` : ""}
              </button>
            </div>

            {tab === "inbox" ? (
              <div className="p-2">
                {items.length > 0 && unreadCount > 0 ? (
                  <div className="mb-1 flex justify-end px-1">
                    <button
                      type="button"
                      className="text-xs font-medium text-blue-600 hover:text-blue-700"
                      onClick={markAllRead}
                    >
                      Mark all read
                    </button>
                  </div>
                ) : null}
                {items.length === 0 ? (
                  <p className="px-1 py-6 text-center text-xs text-slate-500">
                    No alerts yet. Watch a listing, or add a city or county
                    alert. New matches show up here after the snapshot updates.
                  </p>
                ) : (
                  <ul className="max-h-72 space-y-0.5 overflow-y-auto">
                    {items.map((item) => (
                      <li key={item.id} className="flex items-start gap-1">
                        <Link
                          href={item.href}
                          onClick={() => {
                            markRead(item.id);
                            setOpen(false);
                          }}
                          className={cn(
                            "min-w-0 flex-1 rounded-md px-2 py-1.5 hover:bg-slate-50",
                            !item.read && "bg-blue-50/70"
                          )}
                        >
                          <p className="truncate text-sm font-medium text-slate-900">
                            {item.title}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {item.body}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-400">
                            {formatRelative(item.createdAt)}
                          </p>
                        </Link>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          className="mt-1 text-slate-400 hover:text-slate-700"
                          aria-label="Dismiss"
                          onClick={() => dismiss(item.id)}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : (
              <div className="space-y-3 p-3">
                <div className="space-y-2">
                  <p className="text-xs font-medium text-slate-700">
                    New listings in a city or county
                  </p>
                  <Select
                    value={county}
                    items={[
                      { value: "all", label: "Any county" },
                      ...COUNTIES.map((name) => ({
                        value: name,
                        label: name,
                      })),
                    ]}
                    modal={false}
                    onValueChange={(next) => {
                      if (!next) return;
                      setCounty(String(next));
                      setCity("all");
                    }}
                  >
                    <SelectTrigger className="h-8 w-full bg-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent alignItemWithTrigger={false}>
                      <SelectItem value="all">Any county</SelectItem>
                      {COUNTIES.map((name) => (
                        <SelectItem key={name} value={name}>
                          {name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select
                    value={city}
                    items={[
                      { value: "all", label: "Any city" },
                      ...cityOptions.map((name) => ({
                        value: name,
                        label: name,
                      })),
                    ]}
                    modal={false}
                    onValueChange={(next) => {
                      if (next) setCity(String(next));
                    }}
                  >
                    <SelectTrigger className="h-8 w-full bg-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent alignItemWithTrigger={false}>
                      <SelectItem value="all">Any city</SelectItem>
                      {cityOptions.map((name) => (
                        <SelectItem key={name} value={name}>
                          {name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    type="button"
                    size="sm"
                    className="w-full"
                    onClick={addAreaAlert}
                  >
                    Add alert
                  </Button>
                </div>
                {rules.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No alerts yet. Use Notify on a listing, or add a city or
                    county above.
                  </p>
                ) : (
                  <ul className="max-h-48 space-y-1 overflow-y-auto">
                    {rules.map((rule) => (
                      <li
                        key={rule.id}
                        className="flex items-start gap-1 rounded-md px-1 py-0.5"
                      >
                        <p className="min-w-0 flex-1 truncate text-sm text-slate-700">
                          {ruleLabel(rule, auctions)}
                        </p>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          className="text-slate-400 hover:text-red-600"
                          aria-label={`Remove ${ruleLabel(rule, auctions)}`}
                          onClick={() => {
                            removeRule(rule.id);
                            toast.success("Alert removed");
                          }}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </>
        )}
      </PopoverContent>
    </Popover>
  );
}
