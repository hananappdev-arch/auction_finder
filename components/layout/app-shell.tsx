"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { AppSidebar, MobileNav } from "@/components/layout/app-sidebar";
import { NotificationBell } from "@/components/notification-bell";
import { APP_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isMap = pathname === "/map";

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AppSidebar />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-4">
          <div className="flex items-center gap-3 lg:hidden">
            <MobileNav />
            <span className="text-sm font-semibold text-slate-900">
              {APP_NAME}
            </span>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <NotificationBell />
            <Link
              href="/pricing"
              className={cn(
                "rounded-lg px-3 py-1.5 text-sm font-semibold text-white lg:hidden",
                pathname === "/pricing"
                  ? "bg-blue-800"
                  : "bg-blue-600 hover:bg-blue-700"
              )}
            >
              Plans
            </Link>
          </div>
        </header>
        <main
          className={cn(
            "flex-1",
            isMap ? "min-h-0 p-0" : "px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
          )}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
