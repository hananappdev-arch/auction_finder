"use client";

import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAccount } from "@/lib/account-store";
import { estimateSourceLabel, formatMoney } from "@/lib/format";
import { hasFeature } from "@/lib/plans";
import type { Auction } from "@/lib/types";

interface RentcastPayload {
  configured: boolean;
  message?: string;
  error?: string;
  provider?: string;
  avm?: { value: number; low: number; high: number } | null;
}

export function MarketValueCard({ auction }: { auction: Auction }) {
  const { plan } = useAccount();
  const [paid, setPaid] = useState<RentcastPayload | null>(null);
  const loadPaid = hasFeature(plan, "mlsComps");

  useEffect(() => {
    if (!loadPaid) return;
    const params = new URLSearchParams({
      address: auction.address,
      city: auction.city,
      zip: auction.zip,
    });
    fetch(`/api/rentcast?${params}`)
      .then((res) => res.json())
      .then((data: RentcastPayload) => setPaid(data))
      .catch(() => setPaid({ configured: false }));
  }, [auction.address, auction.city, auction.zip, loadPaid]);

  const ours = auction.zestimate;
  const paidValue = paid?.avm?.value ?? 0;

  return (
    <Card className="border border-slate-200 bg-white shadow-sm ring-0">
      <CardHeader className="border-b pb-3">
        <CardTitle className="text-sm font-semibold text-slate-900">
          Estimated market value
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 pt-4">
        <div>
          <p className="text-2xl font-semibold tabular-nums text-slate-900">
            {ours ? formatMoney(ours) : "Unavailable"}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {estimateSourceLabel(auction.zestimateScope)}
            {auction.zestimateAsOf ? ` · as of ${auction.zestimateAsOf}` : ""}
          </p>
        </div>
        {auction.taxValue ? (
          <p className="text-sm text-slate-600">
            County tax assessed {formatMoney(auction.taxValue)}
            {ours && auction.taxValue
              ? ` · ${formatMoney(ours - auction.taxValue)} vs assessed`
              : ""}
          </p>
        ) : null}
        {auction.startingBid ? (
          <p className="text-sm text-slate-600">
            Opening bid {formatMoney(auction.startingBid)}
            {ours
              ? ` · implied spread ${formatMoney(ours - auction.startingBid)}`
              : ""}
          </p>
        ) : null}
        {paid?.configured && paidValue ? (
          <div className="rounded-md border border-slate-100 bg-slate-50 px-3 py-2">
            <p className="text-xs font-medium text-slate-500">
              Paid AVM ({paid.provider})
            </p>
            <p className="text-sm font-semibold tabular-nums text-slate-900">
              {formatMoney(paidValue)}
              {paid.avm?.low && paid.avm?.high
                ? ` · ${formatMoney(paid.avm.low)}–${formatMoney(paid.avm.high)}`
                : ""}
            </p>
          </div>
        ) : paid && !paid.configured ? (
          <p className="text-xs text-slate-400">{paid.message}</p>
        ) : null}
        <a
          href={auction.zillowUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
        >
          Compare on Zillow
          <ExternalLink className="size-3" />
        </a>
      </CardContent>
    </Card>
  );
}
