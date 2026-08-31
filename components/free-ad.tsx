"use client";

import Link from "next/link";

export function FreeAd() {
  return (
    <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
      <p className="font-medium">Free plan</p>
      <p className="mt-0.5 text-amber-900/80">
        Watchlist is capped at 5. Investor removes this banner and unlocks
        in-app estimates.{" "}
        <Link href="/pricing" className="font-medium underline underline-offset-2">
          Compare plans
        </Link>
        . Billing (Stripe) is not connected yet.
      </p>
    </div>
  );
}
