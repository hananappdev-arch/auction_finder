"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { toast } from "sonner";

import { LoadingState } from "@/components/loading-state";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAccount } from "@/lib/account-store";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signIn, signedIn, account, signOut } = useAccount();
  const [email, setEmail] = useState(account?.email ?? "");
  const [name, setName] = useState(account?.name ?? "");
  const next = searchParams.get("next") || "/settings";

  function submit(event: React.FormEvent) {
    event.preventDefault();
    try {
      signIn(email, name);
      toast.success("Signed in on this browser");
      router.push(next);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not sign in");
    }
  }

  if (signedIn && account) {
    return (
      <Card className="border border-slate-200 bg-white shadow-sm ring-0">
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Signed in</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-slate-600">
          <p>
            {account.name} · {account.email}
          </p>
          <p className="capitalize">Plan: {account.plan}</p>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => signOut()}>
              Sign out
            </Button>
            <Button render={<Link href="/pricing" />} nativeButton={false}>
              Plans
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border border-slate-200 bg-white shadow-sm ring-0">
      <CardHeader>
        <CardTitle className="text-sm font-semibold">Sign in</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="space-y-3" onSubmit={submit}>
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="bg-white"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Optional"
              className="bg-white"
            />
          </div>
          <p className="text-xs text-slate-500">
            Stored in this browser only. No password and no Stripe — use
            Settings or Plans to preview Investor/Pro.
          </p>
          <Button type="submit">Continue</Button>
        </form>
      </CardContent>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md">
      <PageHeader
        title="Account"
        description="Sign in to keep a plan and watchlist identity on this device. Stripe billing is not connected yet."
      />
      <Suspense fallback={<LoadingState />}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
