import { Badge } from "@/components/ui/badge";
import type { SourceStatus, SourceType } from "@/lib/types";
import { cn } from "@/lib/utils";

const TYPE_CLASS: Record<SourceType, string> = {
  County: "border-blue-200 bg-blue-50 text-blue-700",
  Government: "border-slate-200 bg-slate-50 text-slate-700",
  "Auction Company": "border-violet-200 bg-violet-50 text-violet-700",
  Realtor: "border-sky-200 bg-sky-50 text-sky-700",
};

const STATUS_CLASS: Record<SourceStatus, string> = {
  active: "border-emerald-200 bg-emerald-50 text-emerald-700",
  manual: "border-amber-200 bg-amber-50 text-amber-700",
  error: "border-red-200 bg-red-50 text-red-700",
};

export function SourceBadge({
  type,
  status,
}: {
  type?: SourceType;
  status?: SourceStatus;
}) {
  if (status) {
    return (
      <Badge variant="outline" className={cn("capitalize", STATUS_CLASS[status])}>
        {status === "active" ? "Active" : status === "manual" ? "Manual" : "Error"}
      </Badge>
    );
  }
  if (!type) return null;
  return (
    <Badge variant="outline" className={TYPE_CLASS[type]}>
      {type}
    </Badge>
  );
}
