import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, zestimateCaption } from "@/lib/format";
import type { Auction } from "@/lib/types";
import { cn } from "@/lib/utils";

const ROWS: {
  key:
    | "marketValue"
    | "maxBid"
    | "renovation"
    | "closingCosts"
    | "totalInvestment"
    | "estimatedEquity"
    | "estimatedProfit";
  label: string;
  emphasize?: boolean;
}[] = [
  { key: "marketValue", label: "Zillow estimate" },
  { key: "maxBid", label: "Published opening bid" },
  { key: "renovation", label: "Renovation" },
  { key: "closingCosts", label: "Closing Costs" },
  { key: "totalInvestment", label: "Total Investment" },
  { key: "estimatedEquity", label: "Est. vs opening bid" },
  { key: "estimatedProfit", label: "Estimated Profit", emphasize: true },
];

export function FinancialAnalysis({ auction }: { auction: Auction }) {
  const data = auction.financial;
  const hasEstimate = auction.zestimate > 0;

  return (
    <Card className="border border-slate-200 bg-white shadow-sm ring-0">
      <CardHeader className="border-b pb-3">
        <CardTitle className="text-sm font-semibold text-slate-900">
          Financial Analysis
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-2">
        <p className="py-3 text-sm text-slate-500">
          {hasEstimate
            ? `Zillow Research typical-home value (${zestimateCaption(
                auction.zestimateScope,
                auction.zip,
                auction.county,
                auction.zestimateAsOf
              )}). This is not a property-level Zestimate.`
            : "No Zillow Home Value Index is published for this ZIP or county. Trustee calendars also do not publish rehab or equity estimates."}
        </p>
        <dl className="divide-y divide-slate-100">
          {ROWS.map((row) => {
            const unpublished =
              row.key === "marketValue"
                ? !hasEstimate
                : row.key === "estimatedEquity"
                  ? !hasEstimate || !auction.startingBid
                  : data[row.key] === 0 && row.key !== "maxBid"
                    ? true
                    : false;
            const maxBidUnpublished = row.key === "maxBid" && data.maxBid === 0;
            const hide = unpublished || maxBidUnpublished;
            return (
              <div
                key={row.key}
                className="flex items-center justify-between py-2.5"
              >
                <dt className="text-sm text-slate-500">{row.label}</dt>
                <dd
                  className={cn(
                    "text-sm font-medium",
                    hide
                      ? "text-slate-400"
                      : row.emphasize
                        ? data[row.key] >= 0
                          ? "text-emerald-600"
                          : "text-red-600"
                        : "text-slate-900"
                  )}
                >
                  {hide ? "Not published" : formatCurrency(data[row.key])}
                </dd>
              </div>
            );
          })}
        </dl>
      </CardContent>
    </Card>
  );
}
