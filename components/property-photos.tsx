"use client";

import Image from "next/image";
import { useState } from "react";

import type { Auction } from "@/lib/types";
import { cn } from "@/lib/utils";

export function PropertyPhotos({ auction }: { auction: Auction }) {
  const [active, setActive] = useState(0);
  const photos = auction.photos.slice(0, 4);

  return (
    <div className="space-y-2">
      <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-slate-100">
        <Image
          src={photos[active]}
          alt={`${auction.address} photo ${active + 1}`}
          fill
          className="object-cover"
          sizes="(max-width: 1024px) 100vw, 60vw"
          priority
        />
      </div>
      <div className="grid grid-cols-3 gap-2">
        {photos.slice(1, 4).map((photo, index) => {
          const photoIndex = index + 1;
          return (
            <button
              key={photo}
              type="button"
              onClick={() => setActive(photoIndex)}
              className={cn(
                "relative aspect-[16/10] overflow-hidden rounded-lg bg-slate-100 ring-2 ring-transparent transition-all",
                active === photoIndex && "ring-blue-600"
              )}
            >
              <Image
                src={photo}
                alt={`${auction.address} thumbnail ${photoIndex + 1}`}
                fill
                className="object-cover"
                sizes="200px"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
