"use client";

import Link from "next/link";

import { PropertyImage } from "@/components/property-image";
import { StatusBadge } from "@/components/status-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatAuctionDate, formatCurrency, formatRelative } from "@/lib/format";
import type { Auction } from "@/lib/types";
import { useWatchlist } from "@/lib/watchlist-context";

export function AuctionTable({
  auctions,
  showNotes = false,
}: {
  auctions: Auction[];
  showNotes?: boolean;
}) {
  const { getNotes } = useWatchlist();

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="pl-4">Property</TableHead>
            <TableHead>Auction Date</TableHead>
            <TableHead>Year</TableHead>
            <TableHead>Opening bid</TableHead>
            <TableHead>Est. value</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Last Updated</TableHead>
            {showNotes ? <TableHead className="pr-4">Notes</TableHead> : null}
          </TableRow>
        </TableHeader>
        <TableBody>
          {auctions.map((auction) => {
            const note = getNotes(auction.id) || auction.notes;
            return (
              <TableRow key={auction.id} className="hover:bg-slate-50/80">
                <TableCell className="pl-4">
                  <Link
                    href={`/auctions/${auction.id}`}
                    className="flex items-center gap-3"
                  >
                    <PropertyImage
                      src={auction.photos[0]}
                      alt=""
                      className="h-10 w-14 shrink-0 rounded-md"
                      iconClassName="size-4"
                    />
                    <span>
                      <span className="block font-medium text-slate-900">
                        {auction.address}
                      </span>
                      <span className="block text-xs text-slate-500">
                        {auction.city}, {auction.county}
                      </span>
                    </span>
                  </Link>
                </TableCell>
                <TableCell className="whitespace-nowrap text-slate-600">
                  {formatAuctionDate(auction.auctionDate)}
                </TableCell>
                <TableCell className="tabular-nums text-slate-600">
                  {auction.yearBuilt || "—"}
                </TableCell>
                <TableCell className="font-medium text-slate-900">
                  {formatCurrency(auction.currentBid ?? auction.startingBid)}
                </TableCell>
                <TableCell className="text-slate-700">
                  {formatCurrency(auction.zestimate)}
                </TableCell>
                <TableCell>
                  <StatusBadge status={auction.status} />
                </TableCell>
                <TableCell className="whitespace-nowrap text-slate-500">
                  {formatRelative(auction.lastUpdated)}
                </TableCell>
                {showNotes ? (
                  <TableCell className="max-w-[220px] truncate pr-4 text-slate-500">
                    {note || "—"}
                  </TableCell>
                ) : null}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
