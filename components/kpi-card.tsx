import { TrendingDown, TrendingUp } from "lucide-react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface KpiCardProps {
  label: string;
  value: string;
  delta?: number;
  deltaLabel?: string;
  icon?: React.ReactNode;
}

export function KpiCard({
  label,
  value,
  delta,
  deltaLabel = "this week",
  icon,
}: KpiCardProps) {
  const positive = (delta ?? 0) >= 0;

  return (
    <Card className="gap-3 border border-slate-200 bg-white py-4 shadow-sm ring-0">
      <div className="flex items-start justify-between px-4">
        <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
          {label}
        </p>
        {icon ? (
          <span className="flex size-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            {icon}
          </span>
        ) : null}
      </div>
      <div className="px-4">
        <p className="text-2xl font-semibold tracking-tight text-slate-900">
          {value}
        </p>
        {delta != null ? (
          <p
            className={cn(
              "mt-1 flex items-center gap-1 text-xs font-medium",
              positive ? "text-emerald-600" : "text-red-600"
            )}
          >
            {positive ? (
              <TrendingUp className="size-3.5" />
            ) : (
              <TrendingDown className="size-3.5" />
            )}
            {positive ? "+" : ""}
            {delta} {deltaLabel}
          </p>
        ) : null}
      </div>
    </Card>
  );
}
