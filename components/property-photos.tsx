"use client";

import { useState } from "react";

import { PropertyImage } from "@/components/property-image";
import type { Auction } from "@/lib/types";
import { cn } from "@/lib/utils";

export function PropertyPhotos({ auction }: { auction: Auction }) {
  const photos = auction.photos.filter(Boolean);
  const [active, setActive] = useState(0);

  if (photos.length === 0) {
    return (
      <div className="flex aspect-[16/10] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-6 text-center">
        <PropertyImage className="size-14 rounded-lg" iconClassName="size-7" />
        <p className="text-sm font-medium text-slate-700">No listing photo on file</p>
        <p className="text-xs text-slate-500">
          Photos will appear here when a county or auction source provides them.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <PropertyImage
        src={photos[active]}
        alt={`${auction.address} photo ${active + 1}`}
        className="aspect-[16/10] rounded-xl"
        iconClassName="size-8"
      />
      {photos.length > 1 ? (
        <div className="grid grid-cols-3 gap-2">
          {photos.slice(1, 4).map((photo, index) => {
            const photoIndex = index + 1;
            return (
              <button
                key={photo}
                type="button"
                onClick={() => setActive(photoIndex)}
                className={cn(
                  "overflow-hidden rounded-lg ring-2 ring-transparent",
                  active === photoIndex && "ring-blue-600"
                )}
              >
                <PropertyImage
                  src={photo}
                  alt={`${auction.address} thumbnail ${photoIndex + 1}`}
                  className="aspect-[16/10]"
                />
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
