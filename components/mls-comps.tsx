"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { findComps } from "@/lib/comps";
import { getAuctions } from "@/lib/data";
import {
  formatAuctionDate,
  formatCurrency,
  formatMoney,
  formatParcelDate,
  propertyTypeLabel,
} from "@/lib/format";
import type { Auction } from "@/lib/types";

interface PaidComp {
  address: string;
  price: number;
  date: string;
  distance: number;
  sqft: number;
  yearBuilt: number;
}

interface RentcastPayload {
  configured: boolean;
  message?: string;
  comparables?: PaidComp[];
}

export function MlsComps({ auction }: { auction: Auction }) {
  const local = findComps(auction, getAuctions(), 10);
  const [paid, setPaid] = useState<RentcastPayload | null>(null);

  useEffect(() => {
    const params = new URLSearchParams({
      address: auction.address,
      city: auction.city,
      zip: auction.zip,
    });
    fetch(`/api/rentcast?${params}`)
      .then((res) => res.json())
      .then((data: RentcastPayload) => setPaid(data))
      .catch(() => setPaid({ configured: false }));
  }, [auction.address, auction.city, auction.zip]);

  return (
    <Card className="border border-slate-200 bg-white shadow-sm ring-0">
      <CardHeader className="border-b pb-3">
        <CardTitle className="text-sm font-semibold text-slate-900">
          MLS-style comps
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 pt-4">
        <p className="text-xs text-slate-500">
          Auction comps from this snapshot, plus live sale comps when RentCast
          is configured. These are not an MLS feed.
        </p>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Address</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Year</TableHead>
                <TableHead>Tax</TableHead>
                <TableHead>Opening bid</TableHead>
                <TableHead>Auction</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {local.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-slate-500">
                    No nearby auction comps in this ZIP or city.
                  </TableCell>
                </TableRow>
              ) : (
                local.map((comp) => (
                  <TableRow key={comp.id}>
                    <TableCell>
                      <Link
                        href={`/auctions/${comp.id}`}
                        className="font-medium text-blue-600 hover:text-blue-700"
                      >
                        {comp.address}
                      </Link>
                      <p className="text-xs text-slate-500">
                        {comp.city} · {comp.zip}
                      </p>
                    </TableCell>
                    <TableCell>{propertyTypeLabel(comp.propertyType)}</TableCell>
                    <TableCell>{comp.yearBuilt || "—"}</TableCell>
                    <TableCell>
                      {comp.taxValue ? formatMoney(comp.taxValue) : "—"}
                    </TableCell>
                    <TableCell>{formatCurrency(comp.startingBid)}</TableCell>
                    <TableCell>{formatAuctionDate(comp.auctionDate)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        {paid?.configured && paid.comparables && paid.comparables.length > 0 ? (
          <div>
            <p className="mb-2 text-xs font-medium text-slate-500">
              RentCast sale comps
            </p>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Address</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Sqft</TableHead>
                  <TableHead>Miles</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paid.comparables.map((comp, index) => (
                  <TableRow key={`${comp.address}-${index}`}>
                    <TableCell>{comp.address || "—"}</TableCell>
                    <TableCell>
                      {comp.price ? formatMoney(comp.price) : "—"}
                    </TableCell>
                    <TableCell>
                      {comp.date ? formatParcelDate(comp.date.slice(0, 10)) : "—"}
                    </TableCell>
                    <TableCell>{comp.sqft || "—"}</TableCell>
                    <TableCell>
                      {comp.distance ? comp.distance.toFixed(1) : "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : paid && !paid.configured ? (
          <p className="text-xs text-slate-400">{paid.message}</p>
        ) : null}
      </CardContent>
    </Card>
  );
}
