"use client";

import { ExternalLink } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { computeDeal, parseMoney } from "@/lib/deal-calculator";
import { useDealInputs } from "@/lib/deal-inputs-store";
import { formatMoney, formatPercent } from "@/lib/format";
import type { Auction } from "@/lib/types";
import { cn } from "@/lib/utils";

function Field({
  id,
  label,
  value,
  onChange,
  suffix,
  hint,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  suffix?: string;
  hint?: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-sm font-medium text-slate-700">
        {label}
      </Label>
      <div className="relative">
        <Input
          id={id}
          type="number"
          min={0}
          step="any"
          inputMode="decimal"
          value={value === 0 ? "" : value}
          onChange={(event) => onChange(parseMoney(event.target.value))}
          className="h-9 bg-white pr-10"
        />
        {suffix ? (
          <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-xs text-slate-400">
            {suffix}
          </span>
        ) : null}
      </div>
      {hint}
    </div>
  );
}

function ResultRow({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: string;
  tone?: "default" | "muted" | "positive" | "negative";
}) {
  return (
    <div className="flex items-center justify-between py-2.5">
      <dt className="text-sm text-slate-500">{label}</dt>
      <dd
        className={cn(
          "text-sm font-medium tabular-nums",
          tone === "muted" && "text-slate-400",
          tone === "positive" && "text-emerald-700",
          tone === "negative" && "text-red-700",
          tone === "default" && "text-slate-900"
        )}
      >
        {value}
      </dd>
    </div>
  );
}

export function FinancialAnalysis({
  auction,
  compact = false,
  onOpen,
}: {
  auction: Auction;
  compact?: boolean;
  onOpen?: () => void;
}) {
  const { inputs, setInputs } = useDealInputs(auction.id, auction.startingBid);
  const results = computeDeal(inputs);
  const hasArv = inputs.arv > 0;
  const profitTone =
    !hasArv ? "muted" : results.profit >= 0 ? "positive" : "negative";

  if (compact) {
    return (
      <Card className="border border-slate-200 bg-white shadow-sm ring-0">
        <CardHeader className="border-b pb-3">
          <CardTitle className="text-sm font-semibold text-slate-900">
            Deal calculator
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-2">
          <dl className="divide-y divide-slate-100">
            <ResultRow
              label="Published opening bid"
              value={
                auction.startingBid
                  ? formatMoney(auction.startingBid)
                  : "Not published"
              }
              tone={auction.startingBid ? "default" : "muted"}
            />
            <ResultRow
              label="Max bid"
              value={
                hasArv ? formatMoney(Math.round(results.maxBid)) : "Enter ARV"
              }
              tone={hasArv ? "default" : "muted"}
            />
            <ResultRow
              label="ROI"
              value={
                hasArv && results.roi !== null
                  ? formatPercent(results.roi)
                  : "Enter ARV"
              }
              tone={profitTone}
            />
          </dl>
          <p className="mt-3 text-xs text-slate-500">
            Run max bid, rehab, and ROI from your own ARV on the Analysis tab.
          </p>
          {onOpen ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={onOpen}
            >
              Open calculator
            </Button>
          ) : null}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border border-slate-200 bg-white shadow-sm ring-0">
      <CardHeader className="border-b pb-3">
        <CardTitle className="text-sm font-semibold text-slate-900">
          Deal calculator
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 pt-4">
        <p className="text-xs text-slate-500">
          Your numbers, stored in this browser for this listing. Opening bid is
          prefilled when the trustee published one. We do not estimate market
          value in-app.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            id={`${auction.id}-bid`}
            label="Planned bid"
            value={inputs.bid}
            onChange={(bid) => setInputs({ bid })}
            hint={
              auction.startingBid ? (
                <p className="text-xs text-slate-400">
                  Published opening bid {formatMoney(auction.startingBid)}
                </p>
              ) : (
                <p className="text-xs text-slate-400">
                  Opening bid not published
                </p>
              )
            }
          />
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label
                htmlFor={`${auction.id}-arv`}
                className="text-sm font-medium text-slate-700"
              >
                After-repair value
              </Label>
              <a
                href={auction.zillowUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
              >
                Open Zillow
                <ExternalLink className="size-3" />
              </a>
            </div>
            <Input
              id={`${auction.id}-arv`}
              type="number"
              min={0}
              step="any"
              inputMode="decimal"
              value={inputs.arv || ""}
              onChange={(event) =>
                setInputs({ arv: parseMoney(event.target.value) })
              }
              placeholder="Your ARV"
              className="h-9 bg-white"
            />
          </div>
          <Field
            id={`${auction.id}-rehab`}
            label="Rehab estimate"
            value={inputs.rehab}
            onChange={(rehab) => setInputs({ rehab })}
          />
          <Field
            id={`${auction.id}-closing`}
            label="Closing costs"
            value={inputs.closingPct}
            onChange={(closingPct) => setInputs({ closingPct })}
            suffix="%"
            hint={
              <p className="text-xs text-slate-400">
                Applied to planned bid
                {inputs.bid
                  ? ` · ${formatMoney(results.closingCosts)}`
                  : ""}
              </p>
            }
          />
          <Field
            id={`${auction.id}-holding`}
            label="Holding costs"
            value={inputs.holdingCosts}
            onChange={(holdingCosts) => setInputs({ holdingCosts })}
          />
          <Field
            id={`${auction.id}-profit`}
            label="Desired profit"
            value={inputs.desiredProfit}
            onChange={(desiredProfit) => setInputs({ desiredProfit })}
          />
        </div>
        <dl className="divide-y divide-slate-100 border-t border-slate-100">
          <ResultRow
            label="Max bid"
            value={hasArv ? formatMoney(Math.round(results.maxBid)) : "Enter ARV"}
            tone={hasArv ? "default" : "muted"}
          />
          <ResultRow
            label="Equity (ARV − bid)"
            value={hasArv ? formatMoney(Math.round(results.equity)) : "Enter ARV"}
            tone={hasArv ? "default" : "muted"}
          />
          <ResultRow
            label="Total cash in"
            value={formatMoney(Math.round(results.totalCashIn))}
          />
          <ResultRow
            label="Estimated profit"
            value={hasArv ? formatMoney(Math.round(results.profit)) : "Enter ARV"}
            tone={profitTone}
          />
          <ResultRow
            label="ROI"
            value={
              hasArv && results.roi !== null
                ? formatPercent(results.roi)
                : "Enter ARV"
            }
            tone={profitTone}
          />
        </dl>
        <p className="text-xs text-slate-400">
          Max bid = ARV − rehab − holding − desired profit, then reduced by
          closing percent. ROI = profit ÷ total cash in.
        </p>
      </CardContent>
    </Card>
  );
}
