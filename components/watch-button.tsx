"use client";

import { Star } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useAccount } from "@/lib/account-store";
import { watchlistLimit } from "@/lib/plans";
import { useWatchlist } from "@/lib/watchlist-context";
import { cn } from "@/lib/utils";

export function WatchButton({
  auctionId,
  variant = "icon",
}: {
  auctionId: string;
  variant?: "icon" | "button";
}) {
  const { isWatched, toggleWatch, ids } = useWatchlist();
  const { plan, planInfo } = useAccount();
  const watched = isWatched(auctionId);
  const limit = watchlistLimit(plan);

  function handleClick(event: React.MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    if (!watched && limit !== null && ids.length >= limit) {
      toast.error(
        `${planInfo.name} watchlist is capped at ${limit}. Choose Investor or Pro in Plans (Stripe not connected yet).`
      );
      return;
    }
    toggleWatch(auctionId);
    toast.success(watched ? "Removed from watchlist" : "Added to watchlist");
  }

  if (variant === "button") {
    return (
      <Button
        variant={watched ? "secondary" : "default"}
        onClick={handleClick}
        className="gap-1.5"
      >
        <Star className={cn("size-4", watched && "fill-current")} />
        {watched ? "Watching" : "Watch"}
      </Button>
    );
  }

  return (
    <button
      type="button"
      aria-label={watched ? "Remove from watchlist" : "Add to watchlist"}
      onClick={handleClick}
      className={cn(
        "flex size-8 items-center justify-center rounded-full transition-colors",
        watched
          ? "text-amber-500 hover:bg-amber-50"
          : "text-slate-400 hover:bg-slate-100 hover:text-slate-600"
      )}
    >
      <Star className={cn("size-4", watched && "fill-current")} />
    </button>
  );
}
