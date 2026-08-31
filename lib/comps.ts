import { differenceInCalendarDays, parseISO } from "date-fns";

import type { Auction } from "@/lib/types";

const MAX_COMPS = 8;

function locationScore(subject: Auction, other: Auction): number {
  if (subject.zip && other.zip && subject.zip === other.zip) return 2;
  if (
    subject.city &&
    other.city &&
    subject.city.toLowerCase() === other.city.toLowerCase()
  ) {
    return 1;
  }
  return 0;
}

function bidScore(subject: Auction, other: Auction): number {
  if (!subject.startingBid || !other.startingBid) return 0;
  const ratio =
    Math.abs(other.startingBid - subject.startingBid) / subject.startingBid;
  return Math.max(0, 30 - ratio * 30);
}

function dateScore(subject: Auction, other: Auction): number {
  const days = Math.abs(
    differenceInCalendarDays(
      parseISO(other.auctionDate),
      parseISO(subject.auctionDate)
    )
  );
  return Math.max(0, 20 - days / 7);
}

function scoreComp(subject: Auction, other: Auction): number {
  let score = locationScore(subject, other) * 100;
  if (other.propertyType === subject.propertyType) score += 40;
  score += bidScore(subject, other);
  score += dateScore(subject, other);
  return score;
}

export function findComps(
  subject: Auction,
  pool: Auction[],
  limit = MAX_COMPS
): Auction[] {
  const nearby = pool.filter(
    (auction) =>
      auction.id !== subject.id && locationScore(subject, auction) > 0
  );
  const sameType = nearby.filter(
    (auction) => auction.propertyType === subject.propertyType
  );
  const candidates = sameType.length >= 2 ? sameType : nearby;
  return [...candidates]
    .sort((a, b) => scoreComp(subject, b) - scoreComp(subject, a))
    .slice(0, limit);
}
