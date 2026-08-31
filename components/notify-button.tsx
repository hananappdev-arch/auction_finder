"use client";

import { Bell, BellOff } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useAccount } from "@/lib/account-store";
import { useNotifications } from "@/lib/notification-store";
import { hasFeature } from "@/lib/plans";
import type { Auction } from "@/lib/types";
import { cn } from "@/lib/utils";

export function NotifyButton({
  auction,
  variant = "icon",
}: {
  auction: Auction;
  variant?: "icon" | "button";
}) {
  const { plan } = useAccount();
  const { isWatchingProperty, subscribeProperty, unsubscribeProperty } =
    useNotifications();
  const watching = isWatchingProperty(auction.id);
  const allowed = hasFeature(plan, "alerts");

  function handleClick(event: React.MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    if (!allowed) {
      toast.error("Property alerts are on Investor and Pro. Open Plans to preview.");
      return;
    }
    if (watching) {
      unsubscribeProperty(auction.id);
      toast.success("Stopped alerts for this listing");
      return;
    }
    subscribeProperty(auction);
    toast.success("You'll be notified if this listing changes");
  }

  if (variant === "button") {
    return (
      <Button
        type="button"
        variant={watching ? "secondary" : "outline"}
        onClick={handleClick}
        className="gap-1.5"
      >
        {watching ? <BellOff className="size-4" /> : <Bell className="size-4" />}
        {watching ? "Alert on" : "Notify"}
      </Button>
    );
  }

  return (
    <button
      type="button"
      aria-label={watching ? "Stop listing alerts" : "Notify me about this listing"}
      onClick={handleClick}
      className={cn(
        "flex size-8 items-center justify-center rounded-full transition-colors",
        watching
          ? "text-blue-600 hover:bg-blue-50"
          : "text-slate-400 hover:bg-slate-100 hover:text-slate-600"
      )}
    >
      <Bell className={cn("size-4", watching && "fill-current")} />
    </button>
  );
}
