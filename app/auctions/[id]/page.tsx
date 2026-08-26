import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PropertyDetailView } from "@/components/property-detail-view";
import { getAuctionById } from "@/lib/data";

export const metadata: Metadata = {
  title: "Property",
};

export default async function PropertyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const auction = getAuctionById(id);
  if (!auction) notFound();
  return <PropertyDetailView auction={auction} />;
}
