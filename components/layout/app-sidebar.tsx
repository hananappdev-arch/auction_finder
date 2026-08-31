"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BarChart3,
  Building2,
  Calendar,
  CreditCard,
  Database,
  Gavel,
  LayoutDashboard,
  Map,
  Menu,
  Settings,
  Star,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useAccount } from "@/lib/account-store";
import { APP_NAME } from "@/lib/constants";
import { DATASET_AS_OF } from "@/lib/data";
import { cn } from "@/lib/utils";

const NAV_GROUPS = [
  {
    label: "Research",
    items: [
      { href: "/", label: "Dashboard", icon: LayoutDashboard },
      { href: "/auctions", label: "Auctions", icon: Gavel },
      { href: "/map", label: "Map", icon: Map },
      { href: "/calendar", label: "Calendar", icon: Calendar },
    ],
  },
  {
    label: "Saved",
    items: [{ href: "/watchlist", label: "Watchlist", icon: Star }],
  },
  {
    label: "Data",
    items: [
      { href: "/properties", label: "Properties", icon: Building2 },
      { href: "/sources", label: "Sources", icon: Database },
      { href: "/analytics", label: "Analytics", icon: BarChart3 },
    ],
  },
];

function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-5 px-3">
      <Link
        href="/pricing"
        onClick={onNavigate}
        className={cn(
          "flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors",
          isActivePath(pathname, "/pricing")
            ? "bg-blue-800"
            : "bg-blue-600 hover:bg-blue-700"
        )}
      >
        <CreditCard className="size-4 shrink-0" />
        Plans
      </Link>
      {NAV_GROUPS.map((group) => (
        <div key={group.label}>
          <p className="px-3 pb-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            {group.label}
          </p>
          <div className="flex flex-col gap-0.5">
            {group.items.map((item) => {
              const active = isActivePath(pathname, item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  )}
                >
                  <Icon
                    className={cn(
                      "size-4 shrink-0",
                      active ? "text-blue-600" : "text-slate-400"
                    )}
                  />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
      <div>
        <p className="px-3 pb-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
          Account
        </p>
        <Link
          href="/settings"
          onClick={onNavigate}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
            isActivePath(pathname, "/settings")
              ? "bg-blue-50 text-blue-700"
              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          )}
        >
          <Settings
            className={cn(
              "size-4 shrink-0",
              isActivePath(pathname, "/settings") ? "text-blue-600" : "text-slate-400"
            )}
          />
          Settings
        </Link>
        <AccountNav onNavigate={onNavigate} />
      </div>
    </nav>
  );
}

function AccountNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { signedIn, account, planInfo } = useAccount();

  if (signedIn && account) {
    return (
      <div className="px-3 pt-2 text-xs text-slate-500">
        <p className="truncate font-medium text-slate-700">{account.name}</p>
        <p className="truncate">{planInfo.name} plan</p>
      </div>
    );
  }

  return (
    <Link
      href="/login"
      onClick={onNavigate}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
        isActivePath(pathname, "/login")
          ? "bg-blue-50 text-blue-700"
          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
      )}
    >
      Sign in
    </Link>
  );
}

function Brand() {
  return (
    <Link href="/" className="flex items-center gap-2.5 px-4 py-1">
      <span className="flex size-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm">
        <Building2 className="size-4" />
      </span>
      <span>
        <span className="block text-[15px] font-semibold tracking-tight text-slate-900">
          {APP_NAME}
        </span>
        <span className="block text-[11px] text-slate-400">Foreclosure research</span>
      </span>
    </Link>
  );
}

function SidebarFooter() {
  return (
    <div className="space-y-2 px-5 py-4 text-xs text-slate-500">
      <p>Snapshot {DATASET_AS_OF}</p>
      <p className="flex items-center gap-2">
        <span className="size-1.5 rounded-full bg-emerald-500" />
        Public calendars loaded
      </p>
    </div>
  );
}

export function AppSidebar() {
  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
      <div className="flex h-16 items-center">
        <Brand />
      </div>
      <Separator />
      <div className="flex-1 overflow-y-auto py-4">
        <NavLinks />
      </div>
      <Separator />
      <SidebarFooter />
    </aside>
  );
}

export function MobileNav() {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={() => setOpen(true)}
        aria-label="Open navigation"
      >
        <Menu className="size-5" />
      </Button>
      <SheetContent side="left" className="w-64 p-0">
        <SheetHeader className="h-16 justify-center border-b px-0">
          <SheetTitle className="sr-only">{APP_NAME}</SheetTitle>
          <Brand />
        </SheetHeader>
        <div className="py-4">
          <NavLinks onNavigate={() => setOpen(false)} />
        </div>
        <div className="mt-auto">
          <Separator />
          <SidebarFooter />
        </div>
      </SheetContent>
    </Sheet>
  );
}
