"use client";

import Link from "next/link";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAccount } from "@/lib/account-store";
import { PLAN_ORDER, PLANS, type PlanId } from "@/lib/plans";
import { cn } from "@/lib/utils";

const HIGHLIGHTS: Record<PlanId, string[]> = {
  free: [
    "Browse, filter, map, and calendar",
    "Auction information on each listing",
    "Watchlist of 5 listings",
  ],
  investor: [
    "Full property tabs and research notes",
    "Unlimited watchlist, estimates, and alerts",
    "Everything on Free",
  ],
  pro: [
    "MLS-style comps and paid AVM (with API key)",
    "Sale/lien log and mortgage payoff tracker",
    "Everything on Investor",
  ],
};

export default function PricingPage() {
  const { signedIn, plan, setPlan } = useAccount();

  function choose(next: PlanId) {
    if (!signedIn) return;
    setPlan(next);
    toast.success(`${PLANS[next].name} plan active on this browser`);
  }

  return (
    <div className="mx-auto max-w-[1100px]">
      <PageHeader
        title="Plans"
        description="Stripe is skipped for now. Sign in, then pick a plan to preview gating. Live paid AVM/comps need RENTCAST_API_KEY."
      />
      <div className="grid gap-4 md:grid-cols-3 md:grid-rows-[auto_auto_1fr_auto]">
        {PLAN_ORDER.map((id) => {
          const info = PLANS[id];
          const active = plan === id;
          return (
            <Card
              key={id}
              className={cn(
                "h-full gap-3 overflow-visible border bg-white py-5 shadow-sm ring-0 md:row-span-4 md:grid md:grid-rows-subgrid",
                active ? "border-blue-500" : "border-slate-200"
              )}
            >
              <CardHeader className="pb-0">
                <CardTitle className="text-base font-semibold">
                  {info.name}
                </CardTitle>
              </CardHeader>
              <p className="px-4 text-sm leading-5 text-slate-500">
                {info.tagline}
              </p>
              <CardContent className="min-h-0">
                <ul className="space-y-2 text-sm leading-5 text-slate-600">
                  {HIGHLIGHTS[id].map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </CardContent>
              <div className="px-4">
                {signedIn ? (
                  <Button
                    type="button"
                    variant={active ? "secondary" : "default"}
                    className="w-full"
                    disabled={active}
                    onClick={() => choose(id)}
                  >
                    {active ? "Current plan" : `Use ${info.name}`}
                  </Button>
                ) : (
                  <Link
                    href={`/login?next=/pricing`}
                    className={buttonVariants({ className: "w-full" })}
                  >
                    Sign in to choose
                  </Link>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
