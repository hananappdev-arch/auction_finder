import { Badge } from "@/components/ui/badge";
import { statusLabel } from "@/lib/format";
import type { AuctionStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const STATUS_CLASS: Record<AuctionStatus, string> = {
  upcoming: "border-emerald-200 bg-emerald-50 text-emerald-700",
  active: "border-blue-200 bg-blue-50 text-blue-700",
  sold: "border-amber-200 bg-amber-50 text-amber-700",
  cancelled: "border-red-200 bg-red-50 text-red-700",
  postponed: "border-orange-200 bg-orange-50 text-orange-700",
};

export function StatusBadge({ status }: { status: AuctionStatus }) {
  return (
    <Badge
      variant="outline"
      className={cn("font-medium", STATUS_CLASS[status])}
    >
      {statusLabel(status)}
    </Badge>
  );
}
