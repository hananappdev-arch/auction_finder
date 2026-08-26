"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { X } from "lucide-react";

import { StatusBadge } from "@/components/status-badge";
import { formatAuctionDate, formatCurrency } from "@/lib/format";
import type { Auction } from "@/lib/types";
import { cn } from "@/lib/utils";

const NC_BORDER: [number, number][] = [
  [-84.3218, 34.9884],
  [-84.2916, 35.2155],
  [-83.988, 35.5624],
  [-83.1082, 35.225],
  [-82.5782, 35.2],
  [-82.348, 36.061],
  [-81.7234, 36.357],
  [-81.647, 36.588],
  [-75.87, 36.551],
  [-75.72, 36.2],
  [-75.53, 35.8],
  [-75.46, 35.22],
  [-76.02, 34.85],
  [-76.55, 34.58],
  [-77.34, 34.48],
  [-77.9, 33.84],
  [-78.54, 33.86],
  [-79.06, 33.88],
  [-79.47, 34.2],
  [-80.88, 34.82],
  [-81.43, 35.07],
  [-82.0, 35.13],
  [-82.85, 35.11],
  [-84.3218, 34.9884],
];

const MIN_LNG = -84.55;
const MAX_LNG = -75.3;
const MIN_LAT = 33.7;
const MAX_LAT = 36.7;
const WIDTH = 900;
const HEIGHT = 340;

function project(lat: number, lng: number) {
  const x = ((lng - MIN_LNG) / (MAX_LNG - MIN_LNG)) * WIDTH;
  const y = ((MAX_LAT - lat) / (MAX_LAT - MIN_LAT)) * HEIGHT;
  return { x, y };
}

const NC_PATH = NC_BORDER.map(([lng, lat], index) => {
  const { x, y } = project(lat, lng);
  return `${index === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
}).join(" ") + " Z";

type Cluster =
  | { type: "single"; auction: Auction; x: number; y: number }
  | { type: "group"; auctions: Auction[]; x: number; y: number };

function clusterAuctions(auctions: Auction[]): Cluster[] {
  const buckets = new Map<string, Auction[]>();
  for (const auction of auctions) {
    const key = `${auction.city}|${auction.county}`;
    const list = buckets.get(key) ?? [];
    list.push(auction);
    buckets.set(key, list);
  }
  const result: Cluster[] = [];
  for (const list of buckets.values()) {
    const lat = list.reduce((sum, item) => sum + item.lat, 0) / list.length;
    const lng = list.reduce((sum, item) => sum + item.lng, 0) / list.length;
    const { x, y } = project(lat, lng);
    if (list.length === 1) {
      result.push({ type: "single", auction: list[0], x, y });
    } else {
      result.push({ type: "group", auctions: list, x, y });
    }
  }
  return result;
}

export function NcOutlineMap({
  auctions,
  interactive = true,
  className,
}: {
  auctions: Auction[];
  interactive?: boolean;
  className?: string;
}) {
  const [selected, setSelected] = useState<Auction | null>(null);
  const clusters = useMemo(() => clusterAuctions(auctions), [auctions]);

  return (
    <div className={cn("relative h-full min-h-[240px] bg-[#eef3f8]", className)}>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="h-full w-full"
        role="img"
        aria-label="North Carolina auction map"
      >
        <path
          d={NC_PATH}
          fill="#dbeafe"
          stroke="#93c5fd"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {clusters.map((cluster) => {
          if (cluster.type === "single") {
            const active = selected?.id === cluster.auction.id;
            return (
              <g
                key={cluster.auction.id}
                transform={`translate(${cluster.x} ${cluster.y})`}
                className={interactive ? "cursor-pointer" : undefined}
                onClick={() => interactive && setSelected(cluster.auction)}
              >
                <circle
                  r={active ? 9 : 7}
                  fill="#2563eb"
                  stroke="#fff"
                  strokeWidth="2"
                />
              </g>
            );
          }
          return (
            <g
              key={`${cluster.x}-${cluster.y}`}
              transform={`translate(${cluster.x} ${cluster.y})`}
              className={interactive ? "cursor-pointer" : undefined}
              onClick={() => interactive && setSelected(cluster.auctions[0])}
            >
              <circle r="14" fill="#2563eb" stroke="#fff" strokeWidth="2" />
              <text
                textAnchor="middle"
                dy="4.5"
                className="fill-white text-[11px] font-semibold"
                style={{ fontSize: 11, fontWeight: 600, fill: "white" }}
              >
                {cluster.auctions.length}
              </text>
            </g>
          );
        })}
      </svg>

      {selected && interactive ? (
        <div className="absolute bottom-4 left-4 z-10 w-[min(100%-2rem,20rem)] rounded-xl border border-slate-200 bg-white shadow-lg">
          <button
            type="button"
            onClick={() => setSelected(null)}
            className="absolute top-2 right-2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close preview"
          >
            <X className="size-4" />
          </button>
          <div className="relative h-28 overflow-hidden rounded-t-xl bg-slate-100">
            <Image
              src={selected.photos[0]}
              alt={selected.address}
              fill
              className="object-cover"
              sizes="320px"
            />
          </div>
          <div className="space-y-2 p-3">
            <div className="flex items-start justify-between gap-2 pr-6">
              <div>
                <p className="font-semibold text-slate-900">{selected.address}</p>
                <p className="text-xs text-slate-500">
                  {selected.city}, {selected.county} County
                </p>
              </div>
              <StatusBadge status={selected.status} />
            </div>
            <p className="text-sm text-slate-600">
              {formatAuctionDate(selected.auctionDate)} ·{" "}
              {formatCurrency(selected.startingBid)}
            </p>
            <Link
              href={`/auctions/${selected.id}`}
              className="inline-flex text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              View Property
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
