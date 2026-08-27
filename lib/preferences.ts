import { DATE_RANGES } from "@/lib/constants";
import { isInDateRange } from "@/lib/data";
import { milesFromCountySeat } from "@/lib/geo";
import type { Auction, UserSettings } from "@/lib/types";

export function auctionsMatchingPreferences(
  auctions: Auction[],
  settings: UserSettings
): Auction[] {
  const disabled = new Set(settings.disabledSourceIds);
  const originCounty =
    settings.defaultCounty && settings.defaultCounty !== "all"
      ? settings.defaultCounty
      : null;
  const radiusMiles = Number(settings.searchRadius);
  const countyOnly = settings.searchRadius === "county" || Number.isNaN(radiusMiles);

  return auctions.filter((auction) => {
    if (disabled.has(auction.sourceId)) return false;
    if (settings.onlineOnly && auction.auctionType !== "online") return false;
    if (!isInDateRange(auction.auctionDate, settings.dateRange)) return false;
    if (!originCounty) return true;
    if (countyOnly) return auction.county === originCounty;
    if (auction.county === originCounty) return true;
    const miles = milesFromCountySeat(originCounty, auction);
    if (miles === null) return auction.county === originCounty;
    return miles <= radiusMiles;
  });
}

export function preferenceSummary(settings: UserSettings): string {
  const dateLabel =
    DATE_RANGES.find((range) => range.value === settings.dateRange)?.label ??
    "Selected dates";
  const county =
    !settings.defaultCounty || settings.defaultCounty === "all"
      ? "all counties"
      : settings.searchRadius === "county"
        ? `${settings.defaultCounty} County only`
        : `${settings.defaultCounty} County within ${settings.searchRadius} miles`;
  const online = settings.onlineOnly ? " · online auctions only" : "";
  const hidden = settings.disabledSourceIds.length
    ? ` · ${settings.disabledSourceIds.length} source${
        settings.disabledSourceIds.length === 1 ? "" : "s"
      } hidden`
    : "";
  return `${county} · ${dateLabel}${online}${hidden}`;
}
