"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  addDays,
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { NOW, getAuctions } from "@/lib/data";
import { formatAuctionTime, formatCurrency } from "@/lib/format";
import type { Auction } from "@/lib/types";
import { cn } from "@/lib/utils";

type View = "month" | "week" | "day";

function auctionsOnDay(auctions: Auction[], day: Date) {
  return auctions.filter((auction) => isSameDay(new Date(auction.auctionDate), day));
}

export function CalendarView() {
  const auctions = getAuctions();
  const [view, setView] = useState<View>("month");
  const [cursor, setCursor] = useState(startOfMonth(NOW));
  const [selected, setSelected] = useState(NOW);

  const monthDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(cursor), { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(cursor), { weekStartsOn: 0 });
    return eachDayOfInterval({ start, end });
  }, [cursor]);

  const weekDays = useMemo(() => {
    const start = startOfWeek(selected, { weekStartsOn: 0 });
    return eachDayOfInterval({ start, end: endOfWeek(selected, { weekStartsOn: 0 }) });
  }, [selected]);

  const selectedAuctions = auctionsOnDay(auctions, selected);

  return (
    <div className="mx-auto max-w-[1400px]">
      <PageHeader
        title="Calendar"
        description="Auction dates by month, week, or day."
        actions={
          <div className="flex items-center gap-2">
            {(["month", "week", "day"] as const).map((item) => (
              <Button
                key={item}
                size="sm"
                variant={view === item ? "default" : "outline"}
                onClick={() => setView(item)}
                className="capitalize"
              >
                {item}
              </Button>
            ))}
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="border border-slate-200 bg-white shadow-sm ring-0 lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between border-b py-3">
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => {
                  if (view === "month") setCursor((value) => subMonths(value, 1));
                  else setSelected((value) => addDays(value, view === "week" ? -7 : -1));
                }}
              >
                <ChevronLeft className="size-4" />
              </Button>
              <CardTitle className="text-sm font-semibold">
                {view === "month"
                  ? format(cursor, "MMMM yyyy")
                  : view === "week"
                    ? `Week of ${format(startOfWeek(selected), "MMM d")}`
                    : format(selected, "EEEE, MMM d")}
              </CardTitle>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => {
                  if (view === "month") setCursor((value) => addMonths(value, 1));
                  else setSelected((value) => addDays(value, view === "week" ? 7 : 1));
                }}
              >
                <ChevronRight className="size-4" />
              </Button>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setCursor(startOfMonth(NOW));
                setSelected(NOW);
              }}
            >
              Today
            </Button>
          </CardHeader>
          <CardContent className="p-3">
            {view === "month" ? (
              <div className="grid grid-cols-7 gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                  <div
                    key={day}
                    className="bg-slate-50 py-2 text-center text-[11px] font-medium tracking-wide text-slate-500 uppercase"
                  >
                    {day}
                  </div>
                ))}
                {monthDays.map((day) => {
                  const items = auctionsOnDay(auctions, day);
                  const inMonth = isSameMonth(day, cursor);
                  const isSelected = isSameDay(day, selected);
                  return (
                    <button
                      key={day.toISOString()}
                      type="button"
                      onClick={() => setSelected(day)}
                      className={cn(
                        "min-h-[92px] bg-white p-2 text-left transition-colors hover:bg-slate-50",
                        !inMonth && "bg-slate-50/80 text-slate-400",
                        isSelected && "ring-inset ring-2 ring-blue-600"
                      )}
                    >
                      <span
                        className={cn(
                          "text-xs font-medium",
                          isSameDay(day, NOW) &&
                            "inline-flex size-6 items-center justify-center rounded-full bg-blue-600 text-white"
                        )}
                      >
                        {format(day, "d")}
                      </span>
                      {items.length > 0 ? (
                        <span className="mt-1 block rounded-md bg-blue-50 px-1.5 py-0.5 text-[11px] font-medium text-blue-700">
                          {items.length} Auction{items.length > 1 ? "s" : ""}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ) : null}

            {view === "week" ? (
              <div className="grid grid-cols-7 gap-2">
                {weekDays.map((day) => {
                  const items = auctionsOnDay(auctions, day);
                  return (
                    <button
                      key={day.toISOString()}
                      type="button"
                      onClick={() => setSelected(day)}
                      className={cn(
                        "min-h-[220px] rounded-lg border border-slate-200 p-2 text-left hover:border-blue-200",
                        isSameDay(day, selected) && "border-blue-600 bg-blue-50/40"
                      )}
                    >
                      <p className="text-xs font-medium text-slate-500">
                        {format(day, "EEE d")}
                      </p>
                      <div className="mt-2 space-y-1">
                        {items.map((auction) => (
                          <span
                            key={auction.id}
                            className="block truncate rounded bg-blue-50 px-1.5 py-1 text-[11px] text-blue-700"
                          >
                            {formatAuctionTime(auction.auctionDate)} {auction.address}
                          </span>
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : null}

            {view === "day" ? (
              <div className="space-y-2">
                {selectedAuctions.length === 0 ? (
                  <p className="py-12 text-center text-sm text-slate-500">
                    No auctions on this day.
                  </p>
                ) : (
                  selectedAuctions.map((auction) => (
                    <Link
                      key={auction.id}
                      href={`/auctions/${auction.id}`}
                      className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3 hover:border-blue-200"
                    >
                      <div>
                        <p className="font-medium text-slate-900">{auction.address}</p>
                        <p className="text-sm text-slate-500">
                          {formatAuctionTime(auction.auctionDate)} · {auction.city}
                        </p>
                      </div>
                      <StatusBadge status={auction.status} />
                    </Link>
                  ))
                )}
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card className="border border-slate-200 bg-white shadow-sm ring-0">
          <CardHeader className="border-b py-3">
            <CardTitle className="text-sm font-semibold">
              {format(selected, "EEEE, MMMM d")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pt-4">
            {selectedAuctions.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500">
                No auctions scheduled.
              </p>
            ) : (
              selectedAuctions.map((auction) => (
                <Link
                  key={auction.id}
                  href={`/auctions/${auction.id}`}
                  className="block rounded-lg border border-slate-200 p-3 hover:border-blue-200"
                >
                  <p className="text-xs font-medium text-blue-600">
                    {formatAuctionTime(auction.auctionDate)}
                  </p>
                  <p className="mt-1 font-medium text-slate-900">{auction.address}</p>
                  <p className="text-sm text-slate-500">
                    {auction.city} · {formatCurrency(auction.startingBid)}
                  </p>
                  <div className="mt-2">
                    <StatusBadge status={auction.status} />
                  </div>
                </Link>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
