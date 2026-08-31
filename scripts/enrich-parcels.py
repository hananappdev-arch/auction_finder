#!/usr/bin/env python3
"""Attach year built, coordinates, and county tax-card fields from NC OneMap.

Looks up each address in NC OneMap (public GIS, $0) and stores assessed
value, land/improvement value, and last recorded sale date when present.
Also converts assessed value to an internal research estimate with the
NCDOR county sales-assessment ratio — never shown in-app as a Zestimate.

Run after ingest:  py scripts/enrich-parcels.py
Cache-only backfill:  py scripts/enrich-parcels.py --cache-only
Refresh sale dates:   py scripts/enrich-parcels.py --refresh-sale
"""

from __future__ import annotations

import argparse
import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SALES = ROOT / "data" / "sales.json"
CACHE = ROOT / "data" / "parcel-cache.json"
PARCEL_URL = (
    "https://services.nconemap.gov/secure/rest/services/NC1Map_Parcels/MapServer/0/query"
)
UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
)
WORKERS = 6

# NCDOR sales-assessment ratio study as of 2025-01-01 (median percent).
# Source: https://www.ncdor.gov/2025salesratiobookpdf/open
SALES_RATIOS: dict[str, float] = {
    "Alamance": 92.96, "Alexander": 84.48, "Alleghany": 81.47, "Anson": 90.91,
    "Ashe": 77.80, "Avery": 65.45, "Beaufort": 99.58, "Bertie": 71.28,
    "Bladen": 70.49, "Brunswick": 89.85, "Buncombe": 61.72, "Burke": 78.91,
    "Cabarrus": 94.06, "Caldwell": 95.96, "Camden": 84.63, "Carteret": 98.33,
    "Caswell": 104.97, "Catawba": 87.65, "Chatham": 95.06, "Cherokee": 58.15,
    "Chowan": 70.18, "Clay": 54.15, "Cleveland": 94.82, "Columbus": 88.08,
    "Craven": 81.47, "Cumberland": 100.90, "Currituck": 64.63, "Dare": 99.07,
    "Davidson": 67.55, "Davie": 100.07, "Duplin": 98.08, "Durham": 100.23,
    "Edgecombe": 93.68, "Forsyth": 101.16, "Franklin": 94.62, "Gaston": 88.66,
    "Gates": 96.99, "Graham": 71.97, "Granville": 97.33, "Greene": 70.62,
    "Guilford": 68.31, "Halifax": 95.92, "Harnett": 78.78, "Haywood": 59.27,
    "Henderson": 87.30, "Hertford": 77.22, "Hoke": 78.38, "Hyde": 83.33,
    "Iredell": 90.90, "Jackson": 100.04, "Johnston": 98.78, "Jones": 91.90,
    "Lee": 86.33, "Lenoir": 99.31, "Lincoln": 87.76, "Macon": 84.46,
    "Madison": 95.41, "Martin": 99.49, "McDowell": 77.07, "Mecklenburg": 88.78,
    "Mitchell": 75.39, "Montgomery": 60.28, "Moore": 86.79, "Nash": 89.02,
    "New Hanover": 99.81, "Northampton": 80.57, "Onslow": 76.10, "Orange": 98.96,
    "Pamlico": 62.65, "Pasquotank": 77.40, "Pender": 54.32, "Perquimans": 87.42,
    "Person": 99.77, "Pitt": 95.99, "Polk": 100.47, "Randolph": 75.55,
    "Richmond": 102.90, "Robeson": 95.87, "Rockingham": 91.02, "Rowan": 85.57,
    "Rutherford": 89.63, "Sampson": 95.99, "Scotland": 67.16, "Stanly": 96.66,
    "Stokes": 99.72, "Surry": 98.57, "Swain": 61.11, "Transylvania": 98.93,
    "Tyrrell": 100.34, "Union": 99.85, "Vance": 85.32, "Wake": 95.39,
    "Warren": 98.43, "Washington": 95.29, "Watauga": 66.17, "Wayne": 99.75,
    "Wilkes": 98.53, "Wilson": 92.93, "Yadkin": 73.48, "Yancey": 91.88,
}

STREET_TYPES = (
    "BOULEVARD", "BLVD", "STREET", "STR", "DRIVE", "DR", "ROAD", "RD",
    "LANE", "LN", "COURT", "CT", "CIRCLE", "CIR", "PLACE", "PL", "AVENUE",
    "AVE", "HIGHWAY", "HWY", "TRAIL", "TRL", "PARKWAY", "PKWY", "TERRACE",
    "TER", "WAY", "LOOP", "RUN", "CROSSING", "XING", "POINT", "PT", "PIKE",
    "SQUARE", "SQ", "HILL", "PASS", "TRACE", "TRCE", "BEND", "FORK", "RIDGE",
    "VIEW", "WALK", "ROW", "ALLEY", "ALY", "PATH", "PIKE", "EXT", "EXTENSION",
)
STREET_RE = re.compile(r"\b(?:" + "|".join(STREET_TYPES) + r")\b\.?", re.I)
UNIT_RE = re.compile(r"\b(?:APT|APARTMENT|UNIT|STE|SUITE|#|LOT)\b.*$", re.I)


def parse_street(address: str) -> tuple[str, str] | None:
    raw = (address or "").split("&")[0]
    raw = UNIT_RE.sub("", raw)
    raw = raw.replace(".", " ").replace(",", " ").replace("#", " ")
    raw = re.sub(r"\s+", " ", raw).strip()
    match = re.match(r"^(\d+)\s+(.+)$", raw)
    if not match:
        return None
    num, rest = match.group(1), match.group(2).upper()
    rest = STREET_RE.sub(" ", rest)
    rest = re.sub(r"\s+", " ", rest).strip(" -")
    if not rest:
        return None
    return num, rest


def query_parcels(where: str, limit: int = 40) -> list[dict]:
    params = {
        "where": where,
        "outFields": (
            "siteadd,saddno,saddstr,structyear,parval,improvval,landval,"
            "gisacres,recareano,recareatx,szip,scity,cntyname,parusedesc,parno,"
            "saledate,saledatetx"
        ),
        "f": "json",
        "returnGeometry": "true",
        "outSR": "4326",
        "resultRecordCount": str(limit),
    }
    body = urllib.parse.urlencode(params).encode()
    req = urllib.request.Request(
        PARCEL_URL,
        data=body,
        headers={"User-Agent": UA, "Content-Type": "application/x-www-form-urlencoded"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=40) as resp:
            data = json.loads(resp.read().decode("utf-8", "replace"))
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError):
        return []
    if data.get("error"):
        return []
    return data.get("features") or []


def parcel_from_feature(feat: dict) -> dict:
    return {
        "attributes": feat.get("attributes") or {},
        "geometry": feat.get("geometry") or {},
    }


def match_feature(item: dict, features: list[dict]) -> dict | None:
    parsed = parse_street(item.get("address") or "")
    if not parsed or not features:
        return None
    num, street = parsed
    city_u = (item.get("city") or "").upper()
    prefixes = [f"{num} {street}"]
    parts = street.split()
    if len(parts) > 1:
        prefixes.append(f"{num} {' '.join(parts[:-1])}")
    prefixes.append(f"{num} {parts[0]}")
    street_prefixes = [street]
    if len(parts) > 1:
        street_prefixes.append(f"{parts[0]} {parts[1]}")
    elif parts:
        street_prefixes.append(parts[0])
    scored: list[tuple[int, dict]] = []
    for feat in features:
        attrs = feat.get("attributes") or {}
        site = (attrs.get("siteadd") or "").upper()
        saddno = str(attrs.get("saddno") or "").strip()
        saddstr = (attrs.get("saddstr") or "").upper().strip()
        haystack = site or f"{saddno} {saddstr}".strip()
        scity = (attrs.get("scity") or "").upper()
        sadd_ok = saddno == num and any(saddstr.startswith(sp) for sp in street_prefixes)
        for rank, prefix in enumerate(prefixes):
            if haystack.startswith(prefix) or sadd_ok:
                bonus = 0 if city_u and (city_u in haystack or city_u in scity) else 2
                if saddstr.startswith(street) or haystack.startswith(f"{num} {street}"):
                    rank = 0
                scored.append((rank + bonus, feat))
                break
    if not scored:
        return None
    scored.sort(key=lambda row: row[0])
    return parcel_from_feature(scored[0][1])


def lookup_chunk(county: str, chunk: list[dict]) -> dict[str, dict | None]:
    clauses = []
    for item in chunk:
        parsed = parse_street(item.get("address") or "")
        if not parsed:
            continue
        num, street = parsed
        token = street.replace("'", "''")
        first = street.split()[0].replace("'", "''")
        clauses.append(
            "("
            f"UPPER(siteadd) LIKE '{num} {token}%' OR "
            f"UPPER(siteadd) LIKE '{num} {first}%' OR "
            f"(saddno='{num}' AND UPPER(saddstr) LIKE '{first}%')"
            ")"
        )
    if not clauses:
        return {item["id"]: None for item in chunk}
    county_esc = county.replace("'", "''")
    where = f"({' OR '.join(clauses)}) AND UPPER(cntyname)='{county_esc.upper()}'"
    features = query_parcels(where, limit=max(80, len(chunk) * 6))
    found: dict[str, dict | None] = {}
    for item in chunk:
        found[item["id"]] = match_feature(item, features)
    return found


def money_field(value: object) -> int:
    if isinstance(value, (int, float)) and value > 0:
        return int(round(float(value)))
    return 0


def format_sale_date(attrs: dict) -> str:
    text = attrs.get("saledatetx")
    if isinstance(text, str):
        raw = text.strip()
        if raw and raw.lower() not in ("0", "none", "null", "n/a", "na"):
            date_part = raw.split()[0].replace(".", "/").replace("-", "/")
            for fmt in ("%Y/%m/%d", "%m/%d/%Y", "%Y%m%d", "%m/%d/%y"):
                try:
                    return datetime.strptime(date_part, fmt).strftime("%Y-%m-%d")
                except ValueError:
                    continue
            compact = re.sub(r"\D", "", raw)[:8]
            if len(compact) == 8 and compact.startswith(("19", "20")):
                try:
                    return datetime.strptime(compact, "%Y%m%d").strftime("%Y-%m-%d")
                except ValueError:
                    pass
    ms = attrs.get("saledate")
    if isinstance(ms, (int, float)) and ms > 0:
        seconds = ms / 1000.0 if ms > 1e11 else float(ms)
        try:
            dt = datetime.fromtimestamp(seconds, tz=timezone.utc)
            if 1900 <= dt.year <= 2030:
                return dt.strftime("%Y-%m-%d")
        except (OSError, OverflowError, ValueError):
            pass
    return ""


def cache_has_sale_fields(cached: dict | None) -> bool:
    if not cached or not cached.get("ok") or not cached.get("parcel"):
        return False
    attrs = (cached.get("parcel") or {}).get("attributes") or {}
    return "saledate" in attrs or "saledatetx" in attrs


def format_acres(recareano: float | None, gisacres: float | None) -> str | None:
    acres = None
    for value in (recareano, gisacres):
        if isinstance(value, (int, float)) and 0.04 <= value <= 80:
            acres = float(value)
            break
    if acres is None:
        return None
    if acres >= 1:
        text = f"{acres:.2f}".rstrip("0").rstrip(".")
        return f"{text} acres"
    sqft = int(round(acres * 43560))
    return f"{sqft:,} sqft lot"


def market_from_assessed(parval: float | None, county: str) -> int:
    if not parval or parval < 1000:
        return 0
    ratio = SALES_RATIOS.get(county) or 100.0
    if ratio <= 0:
        ratio = 100.0
    return int(round(parval / (ratio / 100.0) / 100.0) * 100)


def load_cache() -> dict:
    if CACHE.exists():
        try:
            return json.loads(CACHE.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            return {}
    return {}


def apply_parcel(item: dict, parcel: dict) -> None:
    attrs = parcel.get("attributes") or {}
    geom = parcel.get("geometry") or {}
    year = attrs.get("structyear") or 0
    if isinstance(year, (int, float)) and 1800 <= int(year) <= 2028:
        item["yearBuilt"] = int(year)
    parval = attrs.get("parval")
    estimate = market_from_assessed(parval if isinstance(parval, (int, float)) else None, item.get("county") or "")
    if estimate:
        item["zestimate"] = estimate
        item["zestimateScope"] = "property"
        item["zestimateAsOf"] = "2025-01"
        item["taxValue"] = int(round(parval)) if isinstance(parval, (int, float)) else 0
    lot = format_acres(attrs.get("recareano"), attrs.get("gisacres"))
    if lot:
        item["lotSize"] = lot
    lng, lat = geom.get("x"), geom.get("y")
    if isinstance(lat, (int, float)) and isinstance(lng, (int, float)):
        if 33.5 <= lat <= 37.0 and -84.5 <= lng <= -75.0:
            item["lat"] = round(float(lat), 6)
            item["lng"] = round(float(lng), 6)
    zoning = attrs.get("parusedesc")
    if zoning and (item.get("zoning") in (None, "", "Not published")):
        item["zoning"] = str(zoning)
    land = money_field(attrs.get("landval"))
    if land:
        item["landValue"] = land
    improv = money_field(attrs.get("improvval"))
    if improv:
        item["improvementValue"] = improv
    if isinstance(parval, (int, float)) and parval >= 1000:
        item["taxValue"] = int(round(parval))
    sale = format_sale_date(attrs)
    if sale:
        item["lastSaleDate"] = sale


CHUNK = 12


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--cache-only",
        action="store_true",
        help="Apply cached parcels only; skip live NC OneMap lookups",
    )
    parser.add_argument(
        "--refresh-sale",
        action="store_true",
        help="Re-query parcels whose cache is missing saledate fields",
    )
    args = parser.parse_args()

    payload = json.loads(SALES.read_text(encoding="utf-8"))
    listings: list[dict] = payload["listings"]
    cache = load_cache()
    print(f"listings {len(listings)} cached {sum(1 for v in cache.values() if v.get('ok'))}", flush=True)

    hits = misses = from_cache = 0
    t0 = time.time()

    pending: dict[str, list[dict]] = {}
    for item in listings:
        cached = cache.get(item["id"])
        complete = cached and cached.get("ok") and cached.get("parcel")
        if complete and (not args.refresh_sale or cache_has_sale_fields(cached)):
            apply_parcel(item, cached["parcel"])
            hits += 1
            from_cache += 1
            continue
        if args.cache_only:
            if complete:
                apply_parcel(item, cached["parcel"])
                hits += 1
                from_cache += 1
            else:
                misses += 1
            continue
        pending.setdefault(item.get("county") or "", []).append(item)

    jobs: list[tuple[str, list[dict]]] = []
    for county, rows in pending.items():
        for i in range(0, len(rows), CHUNK):
            jobs.append((county, rows[i : i + CHUNK]))
    print(f"live chunks {len(jobs)} pending {sum(len(r) for r in pending.values())}", flush=True)

    if jobs:
        with ThreadPoolExecutor(max_workers=WORKERS) as pool:
            futures = {pool.submit(lookup_chunk, county, chunk): (county, chunk) for county, chunk in jobs}
            done = 0
            for fut in as_completed(futures):
                county, chunk = futures[fut]
                try:
                    found = fut.result()
                except Exception as exc:
                    print(f"chunk error {county}: {exc}", flush=True)
                    found = {item["id"]: None for item in chunk}
                for item in chunk:
                    parcel = found.get(item["id"])
                    if parcel:
                        apply_parcel(item, parcel)
                        cache[item["id"]] = {"ok": True, "parcel": parcel}
                        hits += 1
                    else:
                        cache[item["id"]] = {"ok": False, "parcel": None}
                        misses += 1
                done += 1
                print(
                    f"  chunk {done}/{len(jobs)} {county} n={len(chunk)} hits={hits} miss={misses}",
                    flush=True,
                )

    CACHE.write_text(json.dumps(cache), encoding="utf-8")
    payload["listings"] = listings
    SALES.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    years = sum(1 for row in listings if row.get("yearBuilt"))
    props = sum(1 for row in listings if row.get("zestimateScope") == "property")
    land = sum(1 for row in listings if row.get("landValue"))
    sales = sum(1 for row in listings if row.get("lastSaleDate"))
    print(
        f"wrote {SALES} yearBuilt={years} propertyEstimates={props} "
        f"land={land} lastSale={sales} miss={misses} cacheHits={from_cache} "
        f"{time.time() - t0:.1f}s",
        flush=True,
    )


if __name__ == "__main__":
    main()
