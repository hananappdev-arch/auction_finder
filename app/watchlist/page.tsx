"use client";

import { Download } from "lucide-react";
import { toast } from "sonner";

import { AuctionTable } from "@/components/auction-table";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { getAuctions } from "@/lib/data";
import { useWatchlist } from "@/lib/watchlist-context";

export default function WatchlistPage() {
  const { ids } = useWatchlist();
  const auctions = getAuctions().filter((auction) => ids.includes(auction.id));

  function exportCsv() {
    const header = "Address,City,County,Year Built,Auction Date,Opening Bid,Est Value,Status\n";
    const rows = auctions
      .map((auction) =>
        [
          auction.address,
          auction.city,
          auction.county,
          auction.yearBuilt || "",
          auction.auctionDate,
          auction.currentBid ?? auction.startingBid,
          auction.zestimate || "",
          auction.status,
        ].join(",")
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "nc-auction-watchlist.csv";
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Watchlist exported");
  }

  return (
    <div className="mx-auto max-w-[1200px]">
      <PageHeader
        title="Watchlist"
        description="Properties you are actively tracking."
        actions={
          <Button variant="outline" onClick={exportCsv} disabled={auctions.length === 0}>
            <Download className="size-4" />
            Export
          </Button>
        }
      />
      {auctions.length === 0 ? (
        <EmptyState
          title="Your watchlist is empty"
          description="Star an auction from the list or property page to keep it here."
        />
      ) : (
        <AuctionTable auctions={auctions} showNotes />
      )}
    </div>
  );
}
