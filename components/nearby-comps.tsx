import Link from "next/link";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { findComps } from "@/lib/comps";
import { getAuctions } from "@/lib/data";
import {
  formatAuctionDate,
  formatCurrency,
  propertyTypeLabel,
} from "@/lib/format";
import type { Auction } from "@/lib/types";

export function NearbyComps({ auction }: { auction: Auction }) {
  const comps = findComps(auction, getAuctions());
  const area = auction.zip || auction.city;

  return (
    <Card className="border border-slate-200 bg-white shadow-sm ring-0">
      <CardHeader className="border-b pb-3">
        <CardTitle className="text-sm font-semibold text-slate-900">
          Nearby auction comps
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-3">
        <p className="mb-3 text-xs text-slate-500">
          Other listings in this ZIP or city from our research set
          {area ? ` (${area})` : ""}, similar type and opening bid when
          published. These are not MLS sales or paid comps.
        </p>
        {comps.length === 0 ? (
          <p className="py-2 text-sm text-slate-500">
            No other listings in this ZIP or city in the current snapshot.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {comps.map((comp) => (
              <li key={comp.id} className="py-2.5 first:pt-0 last:pb-0">
                <Link
                  href={`/auctions/${comp.id}`}
                  className="block rounded-md hover:bg-slate-50"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {comp.address}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {comp.city}, {comp.county} County · {comp.zip} ·{" "}
                        {propertyTypeLabel(comp.propertyType)}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-sm font-medium text-slate-900">
                        {formatCurrency(comp.startingBid)}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatAuctionDate(comp.auctionDate)}
                      </p>
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
