"use client";

import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAccount } from "@/lib/account-store";
import { PLANS, hasFeature, type PlanFeature, type PlanId } from "@/lib/plans";

export function PlanGate({
  feature,
  title,
  children,
}: {
  feature: PlanFeature;
  title: string;
  children?: React.ReactNode;
}) {
  const { plan, signedIn } = useAccount();
  if (hasFeature(plan, feature)) return children;

  const needed: PlanId = PLANS.investor.features[feature] ? "investor" : "pro";
  const neededName = PLANS[needed].name;

  return (
    <Card className="border border-dashed border-slate-300 bg-slate-50 shadow-none ring-0">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold text-slate-900">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm text-slate-600">
        <p>
          {neededName} plan required
          {feature === "propertyDetails"
            ? " to open Overview, Timeline, Documents, Notes, Analysis, and History."
            : ""}
          {!signedIn ? " Sign in, then choose a plan. Stripe is not connected yet." : ""}
        </p>
        <div className="flex flex-wrap gap-2">
          {signedIn ? (
            <Link href="/pricing" className={buttonVariants({ size: "sm" })}>
              View plans
            </Link>
          ) : (
            <Link
              href={`/login?next=/pricing`}
              className={buttonVariants({ size: "sm" })}
            >
              Sign in
            </Link>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
