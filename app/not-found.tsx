import Link from "next/link";

import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg pt-16">
      <EmptyState
        title="Page not found"
        description="That auction or route is not in the current dataset."
        action={
          <Button render={<Link href="/auctions" />} nativeButton={false}>
            Back to Auctions
          </Button>
        }
      />
    </div>
  );
}
