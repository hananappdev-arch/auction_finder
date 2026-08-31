#!/usr/bin/env python3
"""Attach Zillow Home Value Index figures and register extra calendars.

ZHVI is Zillow Research's typical home value by ZIP (fallback: county).
It is not a property-level Zestimate; the app also builds a Zillow search URL.
"""

from __future__ import annotations

import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SALES = ROOT / "data" / "sales.json"
ZHVI_OUT = ROOT / "data" / "zhvi.json"
EXTRA_OUT = ROOT / "data" / "extra-sources.json"
ZIP_CSV = Path("/tmp/auctions2/zhvi_zip.csv")
COUNTY_CSV = Path("/tmp/auctions2/zhvi.csv")


def load_zhvi() -> tuple[dict[str, int], dict[str, int], str]:
    zip_vals: dict[str, int] = {}
    county_vals: dict[str, int] = {}
    as_of = "2026-07"

    if ZIP_CSV.exists():
        with ZIP_CSV.open(newline="") as fh:
            reader = csv.DictReader(fh)
            last = reader.fieldnames[-1] if reader.fieldnames else ""
            as_of = last[:7] if last else as_of
            for row in reader:
                if (row.get("StateName") or row.get("State")) != "NC":
                    continue
                raw = row.get(last) or ""
                if not raw:
                    continue
                zip_vals[row["RegionName"]] = int(round(float(raw)))

    if COUNTY_CSV.exists():
        with COUNTY_CSV.open(newline="") as fh:
            reader = csv.DictReader(fh)
            last = reader.fieldnames[-1] if reader.fieldnames else ""
            if last:
                as_of = last[:7]
            for row in reader:
                if (row.get("StateName") or row.get("State")) != "NC":
                    continue
                raw = row.get(last) or ""
                if not raw:
                    continue
                name = (row.get("RegionName") or "").replace(" County", "").strip()
                county_vals[name] = int(round(float(raw)))

    return zip_vals, county_vals, as_of


def extra_sources() -> list[dict]:
    return [
        {
            "id": "src-epre",
            "name": "ePreForeclosures.com",
            "type": "Realtor",
            "status": "manual",
            "url": "https://epreforeclosures.com/index.php",
            "enabled": True,
            "errors": 0,
            "listings": 0,
            "notes": "Private aggregator of NC foreclosure sales and upset bids. County counts are public (Guilford 39 as of 2026-08-26); individual addresses require a paid login, so they are not copied here.",
        },
        {
            "id": "src-auction-com",
            "name": "Auction.com",
            "type": "Auction Company",
            "status": "manual",
            "url": "https://www.auction.com/nc/",
            "enabled": True,
            "errors": 0,
            "listings": 0,
            "notes": "Private online marketplace for NC courthouse foreclosure events. Inventory is behind a bot wall; open the calendar to bid or download the event list.",
        },
        {
            "id": "src-hubzu",
            "name": "Hubzu",
            "type": "Auction Company",
            "status": "manual",
            "url": "https://www.hubzu.com/",
            "enabled": True,
            "errors": 0,
            "listings": 0,
            "notes": "Private online auction platform for bank-owned and foreclosure homes. Search North Carolina on the site.",
        },
        {
            "id": "src-realtybid",
            "name": "RealtyBid",
            "type": "Auction Company",
            "status": "manual",
            "url": "https://www.realtybid.com/",
            "enabled": True,
            "errors": 0,
            "listings": 0,
            "notes": "Private Covius auction platform for foreclosure and bank-owned inventory.",
        },
        {
            "id": "src-bid4assets",
            "name": "Bid4Assets",
            "type": "Auction Company",
            "status": "manual",
            "url": "https://www.bid4assets.com/",
            "enabled": True,
            "errors": 0,
            "listings": 0,
            "notes": "Private online tax-lien and foreclosure auction site used by some NC local governments.",
        },
        {
            "id": "src-xome",
            "name": "Xome",
            "type": "Auction Company",
            "status": "manual",
            "url": "https://www.xome.com/",
            "enabled": True,
            "errors": 0,
            "listings": 0,
            "notes": "Private online auctions for bank-owned and foreclosure homes. Search NC on the site.",
        },
        {
            "id": "src-hud",
            "name": "HUD Home Store",
            "type": "Government",
            "status": "manual",
            "url": "https://www.hudhomestore.gov/",
            "enabled": True,
            "errors": 0,
            "listings": 0,
            "notes": "Federal HUD-owned homes offered to owner-occupants and investors. Filter to North Carolina.",
        },
        {
            "id": "src-homepath",
            "name": "Fannie Mae HomePath",
            "type": "Government",
            "status": "manual",
            "url": "https://www.homepath.com/",
            "enabled": True,
            "errors": 0,
            "listings": 0,
            "notes": "Fannie Mae real-estate-owned inventory. Not a courthouse foreclosure calendar.",
        },
        {
            "id": "src-homesteps",
            "name": "Freddie Mac HomeSteps",
            "type": "Government",
            "status": "manual",
            "url": "https://www.homesteps.com/",
            "enabled": True,
            "errors": 0,
            "listings": 0,
            "notes": "Freddie Mac REO listings. Search North Carolina on the site.",
        },
        {
            "id": "src-govdeals",
            "name": "GovDeals",
            "type": "Government",
            "status": "manual",
            "url": "https://www.govdeals.com/",
            "enabled": True,
            "errors": 0,
            "listings": 0,
            "notes": "Public surplus auctions used by NC counties and cities (vehicles, equipment, occasional real property).",
        },
        {
            "id": "src-publicsurplus",
            "name": "Public Surplus",
            "type": "Government",
            "status": "manual",
            "url": "https://www.publicsurplus.com/",
            "enabled": True,
            "errors": 0,
            "listings": 0,
            "notes": "Government surplus auction platform used by some NC public agencies.",
        },
        {
            "id": "src-tsc",
            "name": "Trustee Services of Carolina",
            "type": "Auction Company",
            "status": "manual",
            "url": "https://www.noticeregistry.com/north-carolina/category/foreclosure",
            "enabled": True,
            "errors": 0,
            "listings": 0,
            "notes": "Substitute trustee that publishes via legal notices rather than a firm sale grid.",
        },
        {
            "id": "src-mccalla",
            "name": "McCalla Raymer Leibert Pierce",
            "type": "Auction Company",
            "status": "manual",
            "url": "https://www.mccalla.com/",
            "enabled": True,
            "errors": 0,
            "listings": 0,
            "notes": "National foreclosure firm. NC sale list is not published as a public HTML table.",
        },
        {
            "id": "src-rubin",
            "name": "Rubin Lublin LLC",
            "type": "Auction Company",
            "status": "manual",
            "url": "https://www.rubinlublin.com/",
            "enabled": True,
            "errors": 0,
            "listings": 0,
            "notes": "Substitute trustee / foreclosure counsel. Confirm NC sale dates on the firm site or clerk file.",
        },
        {
            "id": "src-qls",
            "name": "Quality Loan Service",
            "type": "Auction Company",
            "status": "manual",
            "url": "https://www.qualityloan.com/",
            "enabled": True,
            "errors": 0,
            "listings": 0,
            "notes": "National trustee sale calendar. Filter to North Carolina.",
        },
        {
            "id": "src-wake-gov",
            "name": "Wake County Sheriff / Civil Process",
            "type": "Government",
            "status": "manual",
            "url": "https://www.wake.gov/",
            "enabled": True,
            "errors": 0,
            "listings": 0,
            "notes": "Sheriff sales and civil process. Confirm execution sales with the civil desk; no downloadable county-wide auction API.",
        },
        {
            "id": "src-wake-tax",
            "name": "Wake County Revenue / Tax Foreclosures",
            "type": "County",
            "status": "manual",
            "url": "https://www.wake.gov/departments-government/tax-administration",
            "enabled": True,
            "errors": 0,
            "listings": 0,
            "notes": "County tax administration. Foreclosure parcels are posted as sales are scheduled.",
        },
        {
            "id": "src-meck-tax",
            "name": "Mecklenburg County Tax Collector",
            "type": "County",
            "status": "manual",
            "url": "https://www.mecknc.gov/",
            "enabled": True,
            "errors": 0,
            "listings": 0,
            "notes": "County tax foreclosure process. Individual parcels are posted by the tax collector as sales are scheduled.",
        },
        {
            "id": "src-durham-tax",
            "name": "Durham County Tax Administration",
            "type": "County",
            "status": "manual",
            "url": "https://www.dconc.gov/county-departments/departments-f-z/tax-administration",
            "enabled": True,
            "errors": 0,
            "listings": 0,
            "notes": "County tax office. Foreclosure and surplus sales are posted as scheduled.",
        },
        {
            "id": "src-forsyth-tax",
            "name": "Forsyth County Tax Administration",
            "type": "County",
            "status": "manual",
            "url": "https://www.forsyth.cc/Tax/",
            "enabled": True,
            "errors": 0,
            "listings": 0,
            "notes": "County tax office. Confirm tax-foreclosure dates with the collector.",
        },
        {
            "id": "src-cumberland-tax",
            "name": "Cumberland County Tax Office",
            "type": "County",
            "status": "manual",
            "url": "https://www.cumberlandcountync.gov/departments/tax-group",
            "enabled": True,
            "errors": 0,
            "listings": 0,
            "notes": "County tax office. Tax-sale parcels are posted as the commissioner schedules them.",
        },
        {
            "id": "src-redfin",
            "name": "Redfin (foreclosure research)",
            "type": "Realtor",
            "status": "manual",
            "url": "https://www.redfin.com/county/2281/NC/Guilford-County/foreclosures",
            "enabled": True,
            "errors": 0,
            "listings": 0,
            "notes": "Private listing portal. Useful for comps; not a primary trustee calendar and not copied into this snapshot.",
        },
        {
            "id": "src-zillow-research",
            "name": "Zillow Research (ZHVI)",
            "type": "Realtor",
            "status": "active",
            "url": "https://www.zillow.com/research/data/",
            "enabled": True,
            "errors": 0,
            "listings": 0,
            "notes": "Zillow Home Value Index is used only when a property-level tax estimate is unavailable. Listing values prefer NC OneMap assessed value adjusted by the NCDOR county sales ratio.",
        },
    ]


def merge_sources(existing: list[dict], extra: list[dict]) -> list[dict]:
    by_id = {s["id"]: s for s in existing}
    for source in extra:
        if source["id"] not in by_id:
            existing.append(source)
            by_id[source["id"]] = source
    return existing


def main() -> None:
    payload = json.loads(SALES.read_text())
    zip_vals, county_vals, as_of = load_zhvi()
    print(f"ZHVI zips {len(zip_vals)} counties {len(county_vals)} asOf {as_of}")

    ZHVI_OUT.write_text(
        json.dumps({"asOf": as_of, "zips": zip_vals, "counties": county_vals}, indent=2)
        + "\n"
    )
    extra = extra_sources()
    EXTRA_OUT.write_text(json.dumps(extra, indent=2) + "\n")

    zip_hits = county_hits = missing = 0
    for item in payload["listings"]:
        if item.get("zestimateScope") == "property" and item.get("zestimate"):
            continue
        z = str(item.get("zip") or "")
        county = item.get("county") or ""
        value = zip_vals.get(z)
        scope = "zip"
        if value is None:
            value = county_vals.get(county)
            scope = "county"
        if value:
            item["zestimate"] = value
            item["zestimateScope"] = scope
            if scope == "zip":
                zip_hits += 1
            else:
                county_hits += 1
        else:
            item["zestimate"] = 0
            item["zestimateScope"] = "none"
            missing += 1
        item["zestimateAsOf"] = as_of

    payload["sources"] = merge_sources(payload["sources"], extra)
    payload["zillowZhviAsOf"] = as_of
    SALES.write_text(json.dumps(payload, indent=2) + "\n")
    print(f"zestimate zip={zip_hits} county={county_hits} missing={missing}")
    print(f"sources {len(payload['sources'])} zhvi {ZHVI_OUT} wrote {SALES}")


if __name__ == "__main__":
    main()
