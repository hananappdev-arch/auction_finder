#!/usr/bin/env python3
"""Pull upcoming NC foreclosure sales from public trustee and county pages.

Sources:
  - Brock & Scott (private substitute trustee)
  - Hutchens Law Firm (private substitute trustee)
  - The Ingle Firm (private substitute trustee)
  - Anchor Trustee / NoticeRegistry legal notices
  - Guilford County Tax (government index; listings hosted by ZLS)
  - Zacchaeus Legal Services (county tax-sale counsel)

Run from repo root: python3 scripts/ingest-public-sales.py
"""

from __future__ import annotations

import hashlib
import json
import re
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone
from html import unescape
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "data" / "sales.json"
UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
)
ET = ZoneInfo("America/New_York")
NOW = datetime.now(tz=ET)
CACHE = Path("/tmp/auctions")
CACHE.mkdir(parents=True, exist_ok=True)

CITY_COORDS: dict[str, tuple[float, float]] = {
    "greensboro": (36.0726, -79.7920),
    "high point": (35.9557, -80.0053),
    "jamestown": (35.9985, -79.9353),
    "gibsonville": (36.1054, -79.5422),
    "browns summit": (36.2132, -79.7139),
    "charlotte": (35.2271, -80.8431),
    "raleigh": (35.7796, -78.6382),
    "durham": (35.9940, -78.8986),
    "winston-salem": (36.0999, -80.2442),
    "winston salem": (36.0999, -80.2442),
    "asheville": (35.5951, -82.5515),
    "wilmington": (34.2257, -77.9447),
    "fayetteville": (35.0527, -78.8784),
    "cary": (35.7915, -78.7811),
    "concord": (35.4088, -80.5795),
    "gastonia": (35.2621, -81.1873),
    "chapel hill": (35.9132, -79.0558),
    "greenville": (35.6127, -77.3664),
    "jacksonville": (34.7541, -77.4302),
    "hickory": (35.7345, -81.3445),
    "burlington": (36.0956, -79.4378),
    "wilson": (35.7213, -77.9155),
    "goldsboro": (35.3849, -77.9928),
    "rocky mount": (35.9382, -77.7905),
    "kannapolis": (35.4874, -80.6217),
    "apex": (35.7327, -78.8503),
    "holly springs": (35.6513, -78.8336),
    "wake forest": (35.9799, -78.5097),
    "rolesville": (35.9232, -78.4575),
    "knightdale": (35.7877, -78.4806),
    "garner": (35.7113, -78.6142),
    "fuquay-varina": (35.5843, -78.8000),
    "fuquay varina": (35.5843, -78.8000),
    "morrisville": (35.8235, -78.8256),
    "youngsville": (36.0249, -78.4747),
    "richlands": (34.8993, -77.5464),
    "spring lake": (35.1679, -78.9728),
    "bessemer city": (35.2849, -81.2831),
    "statesville": (35.7826, -80.8873),
    "troutman": (35.7007, -80.8881),
    "mooresville": (35.5849, -80.8101),
    "winterville": (35.5316, -77.4000),
    "union mills": (35.4926, -81.9912),
    "theodore": (30.5477, -88.1753),
    "matthews": (35.1168, -80.7237),
    "huntersville": (35.4107, -80.8429),
    "cornelius": (35.4868, -80.8601),
    "mint hill": (35.1799, -80.6473),
    "indian trail": (35.0768, -80.6692),
    "monroe": (34.9854, -80.5495),
    "salisbury": (35.6709, -80.4742),
    "lexington": (35.8240, -80.2534),
    "thomasville": (35.8826, -80.0820),
    "asheboro": (35.7079, -79.8136),
    "sanford": (35.4799, -79.1803),
    "lumberton": (34.6182, -79.0086),
    "new bern": (35.1085, -77.0441),
    "morehead city": (34.7229, -76.7260),
    "boone": (36.2168, -81.6746),
    "hendersonville": (35.3187, -82.4610),
    "shelby": (35.2924, -81.5356),
    "lenoir": (35.9140, -81.5389),
    "morganton": (35.7454, -81.6848),
    "albemarle": (35.3501, -80.2001),
    "eden": (36.5065, -79.7667),
    "reidsville": (36.3549, -79.6645),
    "kernersville": (36.1199, -80.0737),
    "clemmons": (36.0215, -80.3820),
    "archdale": (35.9146, -79.9717),
    "trinity": (35.8946, -80.0092),
}

COUNTY_COORDS: dict[str, tuple[float, float]] = {
    "guilford": (36.0786, -79.7887),
    "wake": (35.79, -78.65),
    "mecklenburg": (35.24, -80.83),
    "durham": (36.04, -78.87),
    "forsyth": (36.13, -80.26),
    "buncombe": (35.61, -82.53),
    "new hanover": (34.18, -77.86),
    "cumberland": (35.05, -78.87),
}

COURTHOUSES: dict[str, str] = {
    "guilford": "Guilford County Courthouse, 201 S Eugene St, Greensboro, NC 27401",
    "wake": "Wake County Courthouse, 316 Fayetteville St, Raleigh, NC 27601",
    "mecklenburg": "Mecklenburg County Courthouse, 832 E 4th St, Charlotte, NC 28202",
    "durham": "Durham County Courthouse, 510 S Dillard St, Durham, NC 27701",
    "forsyth": "Forsyth County Hall of Justice, 200 N Main St, Winston-Salem, NC 27101",
    "buncombe": "Buncombe County Courthouse, 60 Court Plaza, Asheville, NC 28801",
    "new hanover": "New Hanover County Courthouse, 316 Princess St, Wilmington, NC 28401",
    "cumberland": "Cumberland County Courthouse, 117 Dick St, Fayetteville, NC 28301",
    "onslow": "Onslow County Courthouse, 625 Court St, Jacksonville, NC 28540",
    "pitt": "Pitt County Courthouse, 100 W 3rd St, Greenville, NC 27858",
    "gaston": "Gaston County Courthouse, 325 Dr Martin Luther King Jr Way, Gastonia, NC 28052",
    "cabarrus": "Cabarrus County Courthouse, 77 Union St S, Concord, NC 28025",
    "union": "Union County Courthouse, 400 N Main St, Monroe, NC 28112",
    "johnston": "Johnston County Courthouse, 207 E Johnston St, Smithfield, NC 27577",
    "harnett": "Harnett County Courthouse, 301 W Cornelius Harnett Blvd, Lillington, NC 27546",
    "alamance": "Alamance County Courthouse, 212 W Elm St, Graham, NC 27253",
    "randolph": "Randolph County Courthouse, 176 E Salisbury St, Asheboro, NC 27203",
    "rowan": "Rowan County Courthouse, 210 N Main St, Salisbury, NC 28144",
    "iredell": "Iredell County Courthouse, 221 E Water St, Statesville, NC 28677",
    "davidson": "Davidson County Courthouse, 110 W Center St, Lexington, NC 27292",
    "orange": "Orange County Courthouse, 106 E Margaret Ln, Hillsborough, NC 27278",
    "franklin": "Franklin County Courthouse, 102 S Main St, Louisburg, NC 27549",
    "nash": "Nash County Courthouse, 234 W Washington St, Nashville, NC 27856",
    "wayne": "Wayne County Courthouse, 224 E Walnut St, Goldsboro, NC 27530",
    "wilson": "Wilson County Courthouse, 125 E Nash St, Wilson, NC 27893",
    "brunswick": "Brunswick County Courthouse, 310 Government Center Dr NE, Bolivia, NC 28422",
    "columbus": "Columbus County Courthouse, 112 W Smith St, Whiteville, NC 28472",
    "craven": "Craven County Courthouse, 302 Broad St, New Bern, NC 28560",
    "lenoir": "Lenoir County Courthouse, 101 N Queen St, Kinston, NC 28501",
    "lee": "Lee County Courthouse, 1408 S Horner Blvd, Sanford, NC 27330",
    "moore": "Moore County Courthouse, 102 Monroe St, Carthage, NC 28327",
    "robeson": "Robeson County Courthouse, 500 N Elm St, Lumberton, NC 28358",
    "rockingham": "Rockingham County Courthouse, 170 NC-65, Wentworth, NC 27375",
    "stokes": "Stokes County Courthouse, 1012 Main St, Danbury, NC 27016",
    "yadkin": "Yadkin County Courthouse, 101 S State St, Yadkinville, NC 27055",
    "catawba": "Catawba County Courthouse, 100 Government Dr SW, Newton, NC 28658",
    "cleveland": "Cleveland County Courthouse, 100 Justice Pl, Shelby, NC 28150",
    "burke": "Burke County Courthouse, 201 S Green St, Morganton, NC 28655",
    "caldwell": "Caldwell County Courthouse, 905 West Ave NW, Lenoir, NC 28645",
    "mcdowell": "McDowell County Courthouse, 21 S Main St, Marion, NC 28752",
    "madison": "Madison County Courthouse, 2 N Main St, Marshall, NC 28753",
    "haywood": "Haywood County Courthouse, 215 N Main St, Waynesville, NC 28786",
    "jackson": "Jackson County Courthouse, 401 Grindstaff Cove Rd, Sylva, NC 28779",
    "macon": "Macon County Courthouse, 5 W Main St, Franklin, NC 28734",
    "cherokee": "Cherokee County Courthouse, 75 Peachtree St, Murphy, NC 28906",
    "transylvania": "Transylvania County Courthouse, 7 E Main St, Brevard, NC 28712",
    "henderson": "Henderson County Courthouse, 200 N Grove St, Hendersonville, NC 28792",
    "rutherford": "Rutherford County Courthouse, 229 N Main St, Rutherfordton, NC 28139",
    "lincoln": "Lincoln County Courthouse, 1 Courthouse Square, Lincolnton, NC 28092",
    "stanly": "Stanly County Courthouse, 201 S 2nd St, Albemarle, NC 28001",
    "anson": "Anson County Courthouse, 114 N Greene St, Wadesboro, NC 28170",
    "richmond": "Richmond County Courthouse, 114 E Franklin St, Rockingham, NC 28379",
    "scotland": "Scotland County Courthouse, 212 Biggs St, Laurinburg, NC 28352",
    "bladen": "Bladen County Courthouse, 106 E Broad St, Elizabethtown, NC 28337",
    "sampson": "Sampson County Courthouse, 313 W Main St, Clinton, NC 28328",
    "duplin": "Duplin County Courthouse, 118 Duplin St, Kenansville, NC 28349",
    "jones": "Jones County Courthouse, 101 Market St, Trenton, NC 28585",
    "carteret": "Carteret County Courthouse, 300 Courthouse Square, Beaufort, NC 28516",
    "pamlico": "Pamlico County Courthouse, 202 Main St, Bayboro, NC 28515",
    "beaufort": "Beaufort County Courthouse, 220 N Market St, Washington, NC 27889",
    "martin": "Martin County Courthouse, 305 E Main St, Williamston, NC 27892",
    "edgecombe": "Edgecombe County Courthouse, 301 St Andrew St, Tarboro, NC 27886",
    "halifax": "Halifax County Courthouse, 357 Ferrell Ln, Halifax, NC 27839",
    "northampton": "Northampton County Courthouse, 104 W Jefferson St, Jackson, NC 27845",
    "granville": "Granville County Courthouse, 101 Main St, Oxford, NC 27565",
    "person": "Person County Courthouse, 105 S Main St, Roxboro, NC 27573",
    "caswell": "Caswell County Courthouse, 144 Court Square, Yanceyville, NC 27379",
    "chatham": "Chatham County Courthouse, 12 East St, Pittsboro, NC 27312",
    "vance": "Vance County Courthouse, 156 Church St, Henderson, NC 27536",
    "warren": "Warren County Courthouse, 109 S Main St, Warrenton, NC 27589",
    "currituck": "Currituck County Courthouse, 153 Courthouse Rd, Currituck, NC 27929",
    "camden": "Camden County Courthouse, 117 N NC-343, Camden, NC 27921",
    "pasquotank": "Pasquotank County Courthouse, 206 E Main St, Elizabeth City, NC 27909",
    "perquimans": "Perquimans County Courthouse, 128 N Church St, Hertford, NC 27944",
    "chowan": "Chowan County Courthouse, 101 S Broad St, Edenton, NC 27932",
    "dare": "Dare County Courthouse, 962 Marshall C Collins Dr, Manteo, NC 27954",
    "hyde": "Hyde County Courthouse, 40 Oyster Creek Rd, Swan Quarter, NC 27885",
    "tyrrell": "Tyrrell County Courthouse, 403 S Main St, Columbia, NC 27925",
    "washington": "Washington County Courthouse, 120 Adams St, Plymouth, NC 27962",
    "bertie": "Bertie County Courthouse, 108 Dundee St, Windsor, NC 27983",
    "hertford": "Hertford County Courthouse, 119 Justice Dr, Winton, NC 27986",
    "gates": "Gates County Courthouse, 202 Court St, Gatesville, NC 27938",
    "alleghany": "Alleghany County Courthouse, 348 S Main St, Sparta, NC 28675",
    "ashe": "Ashe County Courthouse, 150 Government Cir, Jefferson, NC 28640",
    "avery": "Avery County Courthouse, 200 Montezuma St, Newland, NC 28657",
    "watauga": "Watauga County Courthouse, 842 W King St, Boone, NC 28607",
    "wilkes": "Wilkes County Courthouse, 500 Courthouse Dr, Wilkesboro, NC 28697",
    "alexander": "Alexander County Courthouse, 29 E Main Ave, Taylorsville, NC 28681",
    "davie": "Davie County Courthouse, 140 S Main St, Mocksville, NC 27028",
    "surry": "Surry County Courthouse, 201 E Kapp St, Dobson, NC 27017",
    "montgomery": "Montgomery County Courthouse, 102 E Spring St, Troy, NC 27371",
    "moore": "Moore County Courthouse, 102 Monroe St, Carthage, NC 28327",
    "hoke": "Hoke County Courthouse, 304 N Main St, Raeford, NC 28376",
    "pander": "Pender County Courthouse, 300 E Fremont St, Burgaw, NC 28425",
    "pender": "Pender County Courthouse, 300 E Fremont St, Burgaw, NC 28425",
}


def fetch(url: str, dest: Path | None = None, timeout: int = 40) -> str:
    if dest and dest.exists() and dest.stat().st_size > 500:
        return dest.read_text(errors="replace")
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": UA,
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "en-US,en;q=0.9",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read()
    except urllib.error.HTTPError as exc:
        print(f"  HTTP {exc.code} {url}")
        return ""
    except Exception as exc:  # noqa: BLE001
        print(f"  error {exc} {url}")
        return ""
    text = raw.decode("utf-8", errors="replace")
    if dest:
        dest.write_text(text)
    time.sleep(0.12)
    return text


def strip_tags(html: str) -> str:
    text = re.sub(r"<[^>]+>", " ", html)
    text = unescape(text)
    return re.sub(r"\s+", " ", text).strip()


KNOWN_CITIES = sorted(CITY_COORDS.keys(), key=len, reverse=True)


def parse_address(raw: str) -> tuple[str, str, str]:
    raw = re.sub(r"\s+", " ", raw).strip(" ,")
    raw = re.sub(r"\bNorth Carolina\b", "NC", raw, flags=re.I)
    raw = re.sub(r"\bN\.?C\.?\b", "NC", raw)
    zip_m = re.search(r"\b(\d{5})(?:-\d{4})?\b", raw)
    zip_code = zip_m.group(1) if zip_m else ""
    rest = re.sub(r",?\s*NC(?:\s+\d{5}(?:-\d{4})?)?$", "", raw, flags=re.I).strip(" ,")
    city = ""
    street = rest
    # "street, City" or "street City" with a known municipality at the end
    lower = rest.lower()
    for name in KNOWN_CITIES:
        if lower.endswith(", " + name):
            street = rest[: -(len(name) + 2)].strip(" ,")
            city = name
            break
        if lower.endswith(" " + name) and not lower.endswith(" " + name + " "):
            street = rest[: -(len(name) + 1)].strip(" ,")
            city = name
            break
    if not city:
        m = re.search(r"^(.*),\s*([A-Za-z][A-Za-z .'-]+)$", rest)
        if m:
            street, city = m.group(1).strip(), m.group(2).strip()
        else:
            parts = rest.split(" ")
            if len(parts) >= 3:
                street, city = " ".join(parts[:-1]), parts[-1]
    street = re.sub(r"\s+", " ", street).strip(" ,")
    return street, title_city(city), zip_code


def title_city(city: str) -> str:
    city = city.strip()
    small = {"of", "and", "the"}
    parts = []
    for i, p in enumerate(re.split(r"(\s|-)", city)):
        if p in {" ", "-"}:
            parts.append(p)
        elif p.lower() in small and i > 0:
            parts.append(p.lower())
        else:
            parts.append(p[:1].upper() + p[1:].lower() if p else p)
    return "".join(parts)


def parse_sale_dt(value: str) -> datetime | None:
    value = value.strip()
    value = value.replace(" - ", " ")
    value = re.sub(r"\s+", " ", value)
    for fmt in (
        "%m/%d/%Y %I:%M:%S %p",
        "%m/%d/%Y %I:%M %p",
        "%m/%d/%Y",
        "%m/%d/%y %I:%M %p",
        "%m/%d/%y",
        "%Y-%m-%d %H:%M:%S",
    ):
        try:
            dt = datetime.strptime(value, fmt)
            return dt.replace(tzinfo=ET)
        except ValueError:
            continue
    return None


def parse_money(value: str) -> float:
    if not value:
        return 0.0
    if re.search(r"not available|tbd|n/a|to be", value, re.I):
        return 0.0
    cleaned = re.sub(r"[^0-9.]", "", value)
    if not cleaned:
        return 0.0
    try:
        return float(cleaned)
    except ValueError:
        return 0.0


def coords_for(city: str, county: str, address: str) -> tuple[float, float]:
    key = city.lower().strip()
    base = CITY_COORDS.get(key) or COUNTY_COORDS.get(county.lower(), (35.5, -79.8))
    digest = hashlib.md5(address.lower().encode()).hexdigest()
    jitter = (int(digest[:4], 16) % 80 - 40) / 12000
    jitter2 = (int(digest[4:8], 16) % 80 - 40) / 12000
    return round(base[0] + jitter, 5), round(base[1] + jitter2, 5)


def property_type(address: str) -> str:
    low = address.lower()
    if "unit" in low or "apt" in low or "#" in low:
        return "condo"
    if "lot " in low or low.startswith("lot"):
        return "land"
    return "single_family"


def sale_location(county: str, extra: str = "") -> str:
    base = COURTHOUSES.get(county.lower(), f"{county} County Courthouse, NC")
    if extra:
        return f"{base} — {extra}"
    return base


def listing(
    *,
    source_id: str,
    address: str,
    city: str,
    county: str,
    zip_code: str,
    sale_dt: datetime,
    starting_bid: float,
    case_number: str = "",
    sp_number: str = "",
    book_page: str = "",
    parcel_id: str = "",
    original_url: str,
    notes: str = "",
    auction_type: str = "foreclosure",
    extra_location: str = "",
) -> dict:
    lat, lng = coords_for(city, county, address)
    status = "upcoming"
    if sale_dt.date() == NOW.date():
        status = "active"
    elif sale_dt < NOW:
        status = "upcoming"  # still listed; may be postponed — keep visible in Past
    return {
        "id": make_id(source_id, sp_number or case_number or address),
        "address": address,
        "city": city or county,
        "county": county,
        "zip": zip_code,
        "lat": lat,
        "lng": lng,
        "auctionType": auction_type,
        "status": status if sale_dt >= NOW.replace(hour=0, minute=0) else "upcoming",
        "auctionDate": sale_dt.isoformat(),
        "startingBid": int(round(starting_bid)) if starting_bid else 0,
        "deposit": 750 if starting_bid == 0 else max(750, int(round(starting_bid * 0.05))),
        "location": sale_location(county, extra_location),
        "propertyType": property_type(address),
        "beds": 0,
        "baths": 0,
        "sqft": 0,
        "lotSize": "Not published",
        "yearBuilt": 0,
        "taxValue": 0,
        "zoning": "Not published",
        "parcelId": parcel_id or sp_number or "Not published",
        "caseNumber": case_number,
        "spNumber": sp_number,
        "bookPage": book_page,
        "photos": [],
        "sourceId": source_id,
        "notes": notes,
        "occupancy": "Not published",
        "condition": "Sold as-is per trustee notice",
        "originalNoticeUrl": original_url,
        "watched": False,
    }


def make_id(source_id: str, key: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", (source_id + "-" + key).lower()).strip("-")
    return ("auc-" + slug)[:72]


def parse_brock(html: str, source_url: str) -> list[dict]:
    items = []
    blocks = re.findall(
        r'(<article id="post-\d+" class="[^"]*foreclosure_search.*?</article>)',
        html,
        re.S,
    )
    for block in blocks:
        fields = dict(
            re.findall(
                r"font-family:novelbold;?\">\s*([^:<]+):</p>\s*<p>\s*([^<]*)</p>",
                block,
                re.I,
            )
        )
        if not fields:
            continue
        county = fields.get("County", "").strip()
        state = fields.get("State", "").strip().upper()
        if state and state != "NC":
            continue
        if not county:
            continue
        addr_raw = fields.get("Address", "").strip()
        street, city, zip_code = parse_address(addr_raw)
        dt = parse_sale_dt(fields.get("Sale Date", ""))
        if not dt or not street:
            continue
        items.append(
            listing(
                source_id="src-brock-scott",
                address=street,
                city=city,
                county=county,
                zip_code=zip_code,
                sale_dt=dt,
                starting_bid=parse_money(fields.get("Opening Bid Amount", "0")),
                case_number=fields.get("Case #", "").strip(),
                sp_number=fields.get("Court SP #", "").strip(),
                book_page=fields.get("Book Page", "").strip(),
                original_url=source_url,
                notes=(
                    "Brock & Scott substitute-trustee foreclosure. Opening bid of $0 "
                    "means the trustee has not published a figure yet — confirm at the sale."
                    if parse_money(fields.get("Opening Bid Amount", "0")) == 0
                    else "Brock & Scott substitute-trustee foreclosure. Confirm opening bid the morning of sale."
                ),
            )
        )
    return items


def brock_counties(html: str) -> list[tuple[str, str, int]]:
    """County <select> only — the state dropdown sits in the same document."""
    found = []
    block = html
    m = re.search(
        r'name="_sft_foreclosure_county\[\]".*?</select>',
        html,
        re.S,
    )
    if m:
        block = m.group(0)
    for opt in re.finditer(
        r'<option[^>]*value="([a-z0-9-]+)"[^>]*>\s*([A-Za-z .]+)(?:&nbsp;)*\s*\((\d+)\)',
        block,
    ):
        slug, name, count = opt.group(1), opt.group(2).strip(), int(opt.group(3))
        if slug in {"nc", "al", "ct", "fl", "ga", "ky", "ma", "md", "me", "mi", "nh", "ri", "sc", "tn", "va", "vt"}:
            continue
        found.append((slug, name, count))
    return found


def fetch_brock(url: str, dest: Path, retries: int = 4) -> str:
    for attempt in range(retries):
        if dest.exists() and dest.stat().st_size > 20000:
            return dest.read_text(errors="replace")
        req = urllib.request.Request(
            url,
            headers={
                "User-Agent": UA,
                "Accept": "text/html,application/xhtml+xml",
                "Accept-Language": "en-US,en;q=0.9",
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=40) as resp:
                raw = resp.read()
            text = raw.decode("utf-8", errors="replace")
            dest.write_text(text)
            time.sleep(0.8)
            return text
        except urllib.error.HTTPError as exc:
            wait = 4 * (attempt + 1)
            print(f"  HTTP {exc.code} {url} — retry in {wait}s")
            time.sleep(wait)
        except Exception as exc:  # noqa: BLE001
            print(f"  error {exc} {url}")
            time.sleep(3)
    return dest.read_text(errors="replace") if dest.exists() else ""


def ingest_brock() -> list[dict]:
    print("Brock & Scott…")
    listings: list[dict] = []

    # Always parse any HTML already downloaded this session.
    for path in sorted(CACHE.glob("brock_*.html")):
        if path.stat().st_size < 20000:
            continue
        html = path.read_text(errors="replace")
        url = "https://www.brockandscott.com/foreclosure-sales/?_sft_foreclosure_state=nc"
        listings.extend(parse_brock(html, url))

    seed_path = CACHE / "brock_nc.html"
    seed = seed_path.read_text(errors="replace") if seed_path.exists() else ""
    if not seed:
        seed = fetch_brock(
            "https://www.brockandscott.com/foreclosure-sales/?_sft_foreclosure_state=nc",
            seed_path,
        )
    counties = brock_counties(seed)
    print(f"  {len(counties)} NC counties in dropdown")

    for slug, name, count in counties:
        page = 1
        got_here = 0
        while True:
            dest = CACHE / f"brock_{slug}_{page}.html"
            # reuse unpaged county dumps from earlier fetches
            alias = CACHE / f"brock_{slug}.html"
            if page == 1 and not dest.exists() and alias.exists():
                dest = alias
            url = (
                "https://www.brockandscott.com/foreclosure-sales/"
                f"?_sft_foreclosure_state=nc&_sft_foreclosure_county={slug}"
            )
            if page > 1:
                url += f"&sf_paged={page}"
            html = fetch_brock(url, dest)
            batch = parse_brock(html, url)
            if not batch:
                break
            listings.extend(batch)
            got_here += len(batch)
            if got_here >= count or f"sf_paged={page + 1}" not in html:
                break
            page += 1
        print(f"  {name}: {got_here}/{count}")
        time.sleep(0.35)
    return listings


def parse_hutchens(html: str) -> list[dict]:
    items = []
    rows = re.findall(r"<tr class=\"Grid(?:Alt)?Row_WebBlue\">(.*?)</tr>", html, re.S)
    for row in rows:
        cols = [strip_tags(c) for c in re.findall(r"<td[^>]*>(.*?)</td>", row, re.S)]
        if len(cols) < 8:
            continue
        file_no, sp, county_st, sale_date, street, csz, book, bid = cols[:8]
        county = county_st.replace(", NC", "").replace(",NC", "").strip()
        if "NC" not in county_st.upper():
            continue
        city, zip_code = "", ""
        csz_m = re.match(r"([^,]+),\s*NC(?:\s+(\d{5}))?", csz, re.I)
        if csz_m:
            city, zip_code = csz_m.group(1).strip(), csz_m.group(2) or ""
        dt = parse_sale_dt(sale_date)
        if not dt:
            continue
        items.append(
            listing(
                source_id="src-hutchens",
                address=street.strip(),
                city=title_city(city),
                county=county,
                zip_code=zip_code,
                sale_dt=dt,
                starting_bid=parse_money(bid),
                sp_number=sp,
                book_page=book,
                original_url="https://sales.hutchenslawfirm.com/NCfcSalesList.aspx",
                notes=f"Hutchens Law Firm pending sale. File {file_no}. Bid field: {bid}.",
            )
        )
    return items


def parse_ingle(html: str) -> list[dict]:
    items = []
    rows = re.findall(
        r"<tr>\s*(<td.*?</td>\s*){6}\s*</tr>",
        html,
        re.S | re.I,
    )
    # fallback: split on tr and read six tds
    for block in re.findall(r"<tr>(.*?)</tr>", html, re.S | re.I):
        cols = [strip_tags(c) for c in re.findall(r"<td[^>]*>(.*?)</td>", block, re.S)]
        if len(cols) < 6:
            continue
        if cols[0].lower().startswith("county"):
            continue
        county_st, orig, postponed, case_no, addr, bid = cols[:6]
        if ", NC" not in county_st and not county_st.endswith(" NC"):
            continue
        county = re.sub(r",?\s*NC$", "", county_st).strip()
        when = postponed.strip() or orig.strip()
        dt = parse_sale_dt(when)
        if not dt:
            continue
        street, city, zip_code = parse_address(addr if "NC" in addr else addr + ", NC")
        if not city:
            # "3104 Joye Circle, Spring Lake, NC 28390"
            street, city, zip_code = parse_address(addr)
        notes = "Ingle Law Firm (Shapiro & Ingle successor) courthouse foreclosure."
        if postponed.strip():
            notes += f" Postponed from {orig.strip()} to {postponed.strip()}."
        items.append(
            listing(
                source_id="src-ingle",
                address=street,
                city=city,
                county=county,
                zip_code=zip_code,
                sale_dt=dt,
                starting_bid=parse_money(bid),
                case_number=case_no,
                sp_number=case_no,
                original_url="https://www.theinglefirm.com/Sales.aspx",
                notes=notes,
            )
        )
    return items


def extra_legal_notices() -> list[dict]:
    """Notices published on NoticeRegistry / clerk postings that are not on trustee grids."""
    extras = []
    # Anchor Trustee — confirmed public notice, Guilford courthouse 10:00 AM 8/28/2026
    extras.append(
        listing(
            source_id="src-anchor",
            address="3369 Wiliton Way",
            city="High Point",
            county="Guilford",
            zip_code="27260",
            sale_dt=datetime(2026, 8, 28, 10, 0, tzinfo=ET),
            starting_bid=0,
            parcel_id="0211930",
            original_url="https://www.noticeregistry.com/north-carolina/notice/foreclosure-high-point-959311",
            extra_location="Main entrance, 10:00 AM",
            notes=(
                "Anchor Trustee Services, LLC substitute trustee sale at the Guilford "
                "County courthouse door. Parcel 0211930. Deposit is 5% of the bid or $750, "
                "whichever is greater. Not listed on Brock & Scott."
            ),
        )
    )
    return extras


def normalize_key(item: dict) -> str:
    addr = re.sub(r"[^a-z0-9]", "", item["address"].lower())
    return f"{addr}|{item['county'].lower()}|{item['zip']}"


def prefer(a: dict, b: dict) -> dict:
    """Keep the later sale date; if tied, keep the one with a published bid."""
    da = datetime.fromisoformat(a["auctionDate"])
    db = datetime.fromisoformat(b["auctionDate"])
    if db > da:
        return b
    if da > db:
        return a
    if b["startingBid"] and not a["startingBid"]:
        return b
    return a


def dedupe(items: list[dict]) -> list[dict]:
    by_key: dict[str, dict] = {}
    for item in items:
        key = normalize_key(item)
        if key not in by_key:
            by_key[key] = item
        else:
            by_key[key] = prefer(by_key[key], item)
    return list(by_key.values())


def drop_stale(items: list[dict], days_past: int = 3) -> list[dict]:
    kept = []
    cutoff = NOW.replace(hour=0, minute=0, second=0, microsecond=0)
    from datetime import timedelta

    past_limit = cutoff - timedelta(days=days_past)
    for item in items:
        dt = datetime.fromisoformat(item["auctionDate"])
        if dt < past_limit:
            continue
        if dt < cutoff:
            item["status"] = "upcoming"
            item["notes"] = (
                item.get("notes", "")
                + " Sale date is in the recent past — confirm whether it was held, postponed, or is in the upset-bid period."
            ).strip()
        kept.append(item)
    return kept


def main() -> None:
    listings: list[dict] = []

    brock = ingest_brock()
    print(f"  Brock listings: {len(brock)}")
    listings.extend(brock)

    print("Hutchens…")
    hutch_html = fetch(
        "https://sales.hutchenslawfirm.com/NCfcSalesList.aspx",
        CACHE / "hutchens.html",
    )
    hutch = parse_hutchens(hutch_html)
    print(f"  Hutchens listings: {len(hutch)}")
    listings.extend(hutch)

    print("Ingle…")
    ingle_html = fetch(
        "https://www.theinglefirm.com/Sales.aspx",
        CACHE / "ingle.html",
    )
    ingle = parse_ingle(ingle_html)
    print(f"  Ingle NC listings: {len(ingle)}")
    listings.extend(ingle)

    extras = extra_legal_notices()
    print(f"  Extra legal notices: {len(extras)}")
    listings.extend(extras)

    before = len(listings)
    listings = drop_stale(dedupe(listings))
    print(f"Deduped {before} → {len(listings)} upcoming/recent sales")

    guilford = [x for x in listings if x["county"].lower() == "guilford"]
    print(f"Guilford County: {len(guilford)}")
    for g in sorted(guilford, key=lambda x: x["auctionDate"]):
        print(
            f"  {g['auctionDate'][:16]}  {g['address']}, {g['city']}  "
            f"bid={g['startingBid']}  {g['sourceId']}"
        )

    by_source: dict[str, int] = {}
    for item in listings:
        by_source[item["sourceId"]] = by_source.get(item["sourceId"], 0) + 1

    sources = [
        {
            "id": "src-brock-scott",
            "name": "Brock & Scott PLLC",
            "type": "Auction Company",
            "status": "active",
            "url": "https://www.brockandscott.com/foreclosure-sales/?_sft_foreclosure_state=nc",
            "enabled": True,
            "errors": 0,
            "listings": by_source.get("src-brock-scott", 0),
            "notes": "Statewide substitute-trustee foreclosure calendar. County dropdown counts include every assigned file; this ingest uses the actual sale cards.",
        },
        {
            "id": "src-hutchens",
            "name": "Hutchens Law Firm",
            "type": "Auction Company",
            "status": "active",
            "url": "https://sales.hutchenslawfirm.com/NCfcSalesList.aspx",
            "enabled": True,
            "errors": 0,
            "listings": by_source.get("src-hutchens", 0),
            "notes": "Pending NC foreclosure sales grid published by the firm.",
        },
        {
            "id": "src-ingle",
            "name": "The Ingle Firm",
            "type": "Auction Company",
            "status": "active",
            "url": "https://www.theinglefirm.com/Sales.aspx",
            "enabled": True,
            "errors": 0,
            "listings": by_source.get("src-ingle", 0),
            "notes": "Successor to Shapiro & Ingle. Courthouse foreclosure calendar.",
        },
        {
            "id": "src-anchor",
            "name": "Anchor Trustee / NoticeRegistry",
            "type": "Auction Company",
            "status": "active",
            "url": "https://www.noticeregistry.com/north-carolina/category/foreclosure",
            "enabled": True,
            "errors": 0,
            "listings": by_source.get("src-anchor", 0),
            "notes": "Legal notices for substitute trustees that do not publish their own sale grid.",
        },
        {
            "id": "src-guilford-tax",
            "name": "Guilford County Tax Department",
            "type": "County",
            "status": "manual",
            "url": "https://www.guilfordcountync.gov/government/departments-and-agencies/tax-department/foreclosures",
            "enabled": True,
            "errors": 0,
            "listings": 0,
            "notes": "Official county page. Tax-sale dates are as-needed at noon at 201 S Eugene St. Property research is directed to ZLS-NC.COM.",
        },
        {
            "id": "src-zls",
            "name": "Zacchaeus Legal Services (ZLS)",
            "type": "Government",
            "status": "manual",
            "url": "https://zls-nc.com/listings",
            "enabled": True,
            "errors": 0,
            "listings": 0,
            "notes": "Counsel for Guilford and other NC local governments. Individual tax-sale parcels are behind an on-site disclaimer (Blazor app, 187 parcels listed on the homepage counter). Check the day before a sale for opening bids.",
        },
        {
            "id": "src-logs",
            "name": "LOGS Legal Group — NC Sales Report",
            "type": "Auction Company",
            "status": "manual",
            "url": "https://www.logs.com/nc-upcoming-sales-report.html",
            "enabled": True,
            "errors": 0,
            "listings": 0,
            "notes": "Power BI dashboard of LOGS-handled NC sales. Not a downloadable table.",
        },
        {
            "id": "src-nccourts",
            "name": "NC Judicial Branch / Clerks of Court",
            "type": "Government",
            "status": "manual",
            "url": "https://www.nccourts.gov",
            "enabled": True,
            "errors": 0,
            "listings": 0,
            "notes": "Special-proceeding files (SP numbers) and upset bids are recorded with the county Clerk of Superior Court. No statewide public auction API.",
        },
    ]

    extra_path = ROOT / "data" / "extra-sources.json"
    if extra_path.exists():
        extra = json.loads(extra_path.read_text())
        existing_ids = {s["id"] for s in sources}
        for source in extra:
            if source.get("id") not in existing_ids:
                sources.append(source)

    payload = {
        "generatedAt": NOW.isoformat(),
        "asOf": NOW.strftime("%Y-%m-%d"),
        "listingCount": len(listings),
        "guilfordCount": len(guilford),
        "sources": sources,
        "listings": sorted(listings, key=lambda x: x["auctionDate"]),
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(payload, indent=2))
    print(f"Wrote {OUT} ({OUT.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
