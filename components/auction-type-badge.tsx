import { Badge } from "@/components/ui/badge";
import { auctionTypeLabel } from "@/lib/format";
import type { AuctionType } from "@/lib/types";
import { cn } from "@/lib/utils";

const TYPE_CLASS: Record<AuctionType, string> = {
  foreclosure: "border-blue-200 bg-blue-50 text-blue-700",
  tax_sale: "border-sky-200 bg-sky-50 text-sky-700",
  sheriff_sale: "border-indigo-200 bg-indigo-50 text-indigo-700",
  estate_sale: "border-violet-200 bg-violet-50 text-violet-700",
  online: "border-cyan-200 bg-cyan-50 text-cyan-700",
  courthouse: "border-slate-200 bg-slate-100 text-slate-700",
};

export function AuctionTypeBadge({ type }: { type: AuctionType }) {
  return (
    <Badge variant="outline" className={cn("font-medium", TYPE_CLASS[type])}>
      {auctionTypeLabel(type)}
    </Badge>
  );
}
