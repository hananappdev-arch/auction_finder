"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import L from "leaflet";
import { MapContainer, Marker, TileLayer, useMapEvents } from "react-leaflet";
import { X } from "lucide-react";

import { StatusBadge } from "@/components/status-badge";
import { formatAuctionDate, formatCurrency } from "@/lib/format";
import type { Auction } from "@/lib/types";

import "leaflet/dist/leaflet.css";

const NC_CENTER: [number, number] = [35.5, -79.8];

function pinIcon() {
  return L.divIcon({
    className: "auction-pin",
    html: `<span style="display:block;width:16px;height:16px;border-radius:9999px;background:#2563eb;border:2px solid #fff;box-shadow:0 1px 6px rgba(15,23,42,.28)"></span>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });
}

function clusterIcon(count: number) {
  const size = count > 9 ? 36 : 28;
  return L.divIcon({
    className: "auction-cluster",
    html: `<span style="display:flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;border-radius:9999px;background:#2563eb;color:#fff;font-size:12px;font-weight:600;border:2px solid #fff;box-shadow:0 1px 8px rgba(15,23,42,.3)">${count}</span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

type Cluster =
  | { type: "single"; auction: Auction }
  | { type: "group"; count: number; lat: number; lng: number; auctions: Auction[] };

function clusterAuctions(auctions: Auction[], zoom: number): Cluster[] {
  if (zoom >= 9) {
    return auctions.map((auction) => ({ type: "single", auction }));
  }
  const grid = zoom < 7 ? 0.7 : 0.28;
  const buckets = new Map<string, Auction[]>();
  for (const auction of auctions) {
    const key = `${Math.round(auction.lat / grid)}_${Math.round(auction.lng / grid)}`;
    const list = buckets.get(key) ?? [];
    list.push(auction);
    buckets.set(key, list);
  }
  const result: Cluster[] = [];
  for (const list of buckets.values()) {
    if (list.length === 1) {
      result.push({ type: "single", auction: list[0] });
    } else {
      const lat = list.reduce((sum, item) => sum + item.lat, 0) / list.length;
      const lng = list.reduce((sum, item) => sum + item.lng, 0) / list.length;
      result.push({ type: "group", count: list.length, lat, lng, auctions: list });
    }
  }
  return result;
}

function ZoomTracker({ onZoom }: { onZoom: (zoom: number) => void }) {
  useMapEvents({
    zoomend: (event) => onZoom(event.target.getZoom()),
  });
  return null;
}

export default function AuctionMapInner({
  auctions,
  preview,
}: {
  auctions: Auction[];
  preview?: boolean;
}) {
  const [zoom, setZoom] = useState(preview ? 6.4 : 7);
  const [selected, setSelected] = useState<Auction | null>(null);
  const clusters = useMemo(
    () => clusterAuctions(auctions, preview ? 8 : zoom),
    [auctions, preview, zoom]
  );

  return (
    <>
      <MapContainer
        center={NC_CENTER}
        zoom={preview ? 6.4 : 7}
        minZoom={6}
        maxZoom={14}
        scrollWheelZoom={!preview}
        dragging
        zoomControl={!preview}
        attributionControl={!preview}
        className="h-full w-full"
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />
        <ZoomTracker onZoom={setZoom} />
        {clusters.map((cluster) => {
          if (cluster.type === "single") {
            return (
              <Marker
                key={cluster.auction.id}
                position={[cluster.auction.lat, cluster.auction.lng]}
                icon={pinIcon()}
                eventHandlers={{
                  click: () => setSelected(cluster.auction),
                }}
              />
            );
          }
          return (
            <Marker
              key={`c-${cluster.lat}-${cluster.lng}`}
              position={[cluster.lat, cluster.lng]}
              icon={clusterIcon(cluster.count)}
              eventHandlers={{
                click: () => setSelected(cluster.auctions[0]),
              }}
            />
          );
        })}
      </MapContainer>

      {selected && !preview ? (
        <div className="absolute bottom-6 left-6 z-[500] w-[min(100%-3rem,20rem)] rounded-xl border border-slate-200 bg-white shadow-lg">
          <button
            type="button"
            onClick={() => setSelected(null)}
            className="absolute top-2 right-2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close preview"
          >
            <X className="size-4" />
          </button>
          <div className="relative h-32 overflow-hidden rounded-t-xl bg-slate-100">
            <Image
              src={selected.photos[0]}
              alt={selected.address}
              fill
              className="object-cover"
              sizes="320px"
            />
          </div>
          <div className="space-y-2 p-3">
            <div className="flex items-start justify-between gap-2 pr-4">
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
    </>
  );
}
