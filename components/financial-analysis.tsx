import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";
import type { FinancialAnalysis as FinancialAnalysisType } from "@/lib/types";
import { cn } from "@/lib/utils";

const ROWS: { key: keyof FinancialAnalysisType; label: string; emphasize?: boolean }[] = [
  { key: "marketValue", label: "Market Value" },
  { key: "maxBid", label: "Maximum Bid" },
  { key: "renovation", label: "Renovation" },
  { key: "closingCosts", label: "Closing Costs" },
  { key: "totalInvestment", label: "Total Investment" },
  { key: "estimatedEquity", label: "Estimated Equity" },
  { key: "estimatedProfit", label: "Estimated Profit", emphasize: true },
];

export function FinancialAnalysis({
  data,
}: {
  data: FinancialAnalysisType;
}) {
  const unpublished = data.marketValue === 0;

  return (
    <Card className="border border-slate-200 bg-white shadow-sm ring-0">
      <CardHeader className="border-b pb-3">
        <CardTitle className="text-sm font-semibold text-slate-900">
          Financial Analysis
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-2">
        {unpublished ? (
          <p className="py-3 text-sm text-slate-500">
            Trustee calendars do not publish market value, rehab, or equity
            estimates. Use the opening bid (when posted) and run your own
            numbers from the county tax card and a walkthrough.
          </p>
        ) : null}
        <dl className="divide-y divide-slate-100">
          {ROWS.map((row) => (
            <div
              key={row.key}
              className="flex items-center justify-between py-2.5"
            >
              <dt className="text-sm text-slate-500">{row.label}</dt>
              <dd
                className={cn(
                  "text-sm font-medium",
                  unpublished
                    ? "text-slate-400"
                    : row.emphasize
                      ? data[row.key] >= 0
                        ? "text-emerald-600"
                        : "text-red-600"
                      : "text-slate-900"
                )}
              >
                {unpublished ? "Not published" : formatCurrency(data[row.key])}
              </dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
