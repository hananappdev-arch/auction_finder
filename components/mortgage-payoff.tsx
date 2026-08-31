"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { parseMoney } from "@/lib/deal-calculator";
import { formatMoney } from "@/lib/format";
import { usePropertyResearch } from "@/lib/property-research-store";
import type { Auction } from "@/lib/types";

export function MortgagePayoff({ auction }: { auction: Auction }) {
  const { research, setPayoff } = usePropertyResearch(auction.id);
  const bid = auction.startingBid;
  const estimate = auction.zestimate;
  const equityAfterPayoff =
    estimate && research.payoff ? estimate - research.payoff : 0;

  return (
    <Card className="border border-slate-200 bg-white shadow-sm ring-0">
      <CardHeader className="border-b pb-3">
        <CardTitle className="text-sm font-semibold text-slate-900">
          Mortgage payoff
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 pt-4">
        <p className="text-xs text-slate-500">
          Payoff is not published on NC trustee calendars or the deed-of-trust
          book/page. Enter the figure from the servicer or a title search.
        </p>
        {auction.bookPage && auction.bookPage !== "Not published" ? (
          <p className="text-sm text-slate-600">
            Deed of trust reference:{" "}
            <span className="font-medium text-slate-900">{auction.bookPage}</span>
            . Confirm the instrument with the trustee — not a balance.
          </p>
        ) : null}
        <div className="space-y-1.5">
          <Label htmlFor={`${auction.id}-payoff`}>Estimated payoff</Label>
          <Input
            id={`${auction.id}-payoff`}
            type="number"
            min={0}
            value={research.payoff || ""}
            onChange={(event) => setPayoff(parseMoney(event.target.value))}
            placeholder="Amount from servicer"
            className="h-9 bg-white"
          />
        </div>
        <dl className="divide-y divide-slate-100 text-sm">
          <div className="flex justify-between py-2">
            <dt className="text-slate-500">Opening bid</dt>
            <dd className="font-medium tabular-nums">
              {bid ? formatMoney(bid) : "Not published"}
            </dd>
          </div>
          <div className="flex justify-between py-2">
            <dt className="text-slate-500">Payoff vs bid</dt>
            <dd className="font-medium tabular-nums">
              {research.payoff && bid
                ? formatMoney(research.payoff - bid)
                : "—"}
            </dd>
          </div>
          <div className="flex justify-between py-2">
            <dt className="text-slate-500">Estimate − payoff</dt>
            <dd className="font-medium tabular-nums">
              {research.payoff && estimate
                ? formatMoney(equityAfterPayoff)
                : "—"}
            </dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}
