import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";
import type { Auction } from "@/lib/types";
import { cn } from "@/lib/utils";

const ROWS: {
  key: "maxBid" | "renovation" | "closingCosts" | "totalInvestment";
  label: string;
}[] = [
  { key: "maxBid", label: "Published opening bid" },
  { key: "renovation", label: "Renovation" },
  { key: "closingCosts", label: "Closing Costs" },
  { key: "totalInvestment", label: "Total Investment" },
];

export function FinancialAnalysis({ auction }: { auction: Auction }) {
  const data = auction.financial;

  return (
    <Card className="border border-slate-200 bg-white shadow-sm ring-0">
      <CardHeader className="border-b pb-3">
        <CardTitle className="text-sm font-semibold text-slate-900">
          Financial Analysis
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-2">
        <p className="py-3 text-sm text-slate-500">
          Trustee calendars do not publish market value, rehab, or equity. Use the
          Zillow link on this page for a live Zestimate, then run your own numbers.
        </p>
        <dl className="divide-y divide-slate-100">
          {ROWS.map((row) => {
            const hide =
              row.key === "maxBid" ? data.maxBid === 0 : data[row.key] === 0;
            return (
              <div
                key={row.key}
                className="flex items-center justify-between py-2.5"
              >
                <dt className="text-sm text-slate-500">{row.label}</dt>
                <dd
                  className={cn(
                    "text-sm font-medium",
                    hide ? "text-slate-400" : "text-slate-900"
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
