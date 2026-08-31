import type { NextRequest } from "next/server";

const RENTCAST = "https://api.rentcast.io/v1";

function asNumber(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export async function GET(request: NextRequest) {
  const key = process.env.RENTCAST_API_KEY;
  if (!key) {
    return Response.json({
      configured: false,
      message:
        "Add RENTCAST_API_KEY to .env.local for live AVM, sale comps, and property records.",
    });
  }

  const address = request.nextUrl.searchParams.get("address")?.trim();
  const city = request.nextUrl.searchParams.get("city")?.trim();
  const zip = request.nextUrl.searchParams.get("zip")?.trim();
  if (!address || !city) {
    return Response.json({ error: "Address and city are required" }, { status: 400 });
  }

  const full = `${address}, ${city}, NC${zip ? `, ${zip}` : ""}`;
  const headers = { Accept: "application/json", "X-Api-Key": key };

  try {
    const [avmRes, propRes] = await Promise.all([
      fetch(
        `${RENTCAST}/avm/value?${new URLSearchParams({
          address: full,
          compCount: "8",
        })}`,
        { headers, next: { revalidate: 86400 } }
      ),
      fetch(
        `${RENTCAST}/properties?${new URLSearchParams({
          address: full,
        })}`,
        { headers, next: { revalidate: 86400 } }
      ),
    ]);

    const avm = avmRes.ok ? ((await avmRes.json()) as Record<string, unknown>) : null;
    const props = propRes.ok ? await propRes.json() : null;
    const record = Array.isArray(props) ? props[0] : props;

    const comparables = Array.isArray(avm?.comparables)
      ? (avm.comparables as Record<string, unknown>[]).map((comp) => ({
          address: asString(comp.formattedAddress || comp.address),
          price: asNumber(comp.price ?? comp.lastSalePrice),
          date: asString(comp.listedDate || comp.lastSaleDate || comp.removedDate),
          distance: asNumber(comp.distance),
          sqft: asNumber(comp.squareFootage),
          beds: asNumber(comp.bedrooms),
          baths: asNumber(comp.bathrooms),
          yearBuilt: asNumber(comp.yearBuilt),
          correlation: asNumber(comp.correlation),
        }))
      : [];

    const lastSale = record && typeof record === "object" ? record : null;

    return Response.json({
      configured: true,
      provider: "RentCast",
      avm: avm
        ? {
            value: asNumber(avm.price ?? avm.value),
            low: asNumber(avm.priceRangeLow ?? avm.low),
            high: asNumber(avm.priceRangeHigh ?? avm.high),
          }
        : null,
      comparables,
      property: lastSale
        ? {
            lastSaleDate: asString(
              lastSale.lastSaleDate ?? lastSale.lastSalePriceDate
            ),
            lastSalePrice: asNumber(lastSale.lastSalePrice),
            ownerOccupied: Boolean(lastSale.ownerOccupied),
            features: lastSale.features ?? null,
          }
        : null,
    });
  } catch {
    return Response.json(
      { configured: true, error: "RentCast request failed" },
      { status: 502 }
    );
  }
}
