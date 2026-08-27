# NC Auction Finder

A research dashboard for upcoming North Carolina foreclosure auctions. Listings come from public trustee and county calendars — not invented inventory.

Guilford County is a good example of why that matters: Brock & Scott’s county dropdown shows a file count, but the actual sale cards, Hutchens Law Firm’s pending-sales grid, and other substitute-trustee notices are different sets. This app shows the sale cards.

## What is included

- **Dashboard** — only listings that match **Settings** (county, radius, date range, online-only, enabled sources)
- **Auctions, Map, Properties** — full snapshot with filters that stay in this browser until you click **Clear filters**
- **Calendar, Watchlist, Sources, Analytics**
- Property detail with case / SP number, deed-of-trust book/page, original calendar link, and a **Zillow estimate**
- No stock house photos — trustee calendars do not publish listing photography
- Opening bid of **Not published** when the trustee has not posted a figure (common in NC)

## Zillow estimate

Zillow retired the public Zestimate API. Each listing shows the **Zillow Home Value Index (ZHVI)** for its ZIP code, falling back to the county typical-home value. That is an area index, not a property-level Zestimate. The property page also links to a Zillow address search.

Refresh ZHVI after downloading the research CSVs:

```bash
python3 scripts/attach-zillow-and-sources.py
```

## Sources

Public trustee calendars (listings in this snapshot):

| Source | Type | URL |
| --- | --- | --- |
| Brock & Scott PLLC | Substitute trustee | [NC foreclosure sales](https://www.brockandscott.com/foreclosure-sales/?_sft_foreclosure_state=nc) |
| Hutchens Law Firm | Substitute trustee | [Pending NC sales](https://sales.hutchenslawfirm.com/NCfcSalesList.aspx) |
| The Ingle Firm | Substitute trustee | [Sales calendar](https://www.theinglefirm.com/Sales.aspx) |
| Anchor Trustee / NoticeRegistry | Legal notice | [NC foreclosure notices](https://www.noticeregistry.com/north-carolina/category/foreclosure) |

Public / government indexes (open on the Sources page; parcels are not copied unless they appear on a public HTML calendar):

- Guilford, Wake, Mecklenburg, Durham, Forsyth, and Cumberland tax offices
- Wake County Sheriff / civil process
- Zacchaeus Legal Services (ZLS)
- NC Judicial Branch / clerks of court
- HUD Home Store, Fannie Mae HomePath, Freddie Mac HomeSteps
- GovDeals and Public Surplus

Private calendars registered the same way:

- Auction.com, Hubzu, RealtyBid, Bid4Assets, Xome
- ePreForeclosures.com
- LOGS Legal Group, McCalla, Rubin Lublin, Quality Loan Service, Trustee Services of Carolina
- Redfin (comps / research)
- Zillow Research (ZHVI)

Refresh listings:

```bash
python3 scripts/ingest-public-sales.py
python3 scripts/attach-zillow-and-sources.py
```

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:43123](http://localhost:43123).

```bash
npm run build
npm start
```

Watchlist, Settings, and Auctions filters persist in `localStorage` in this browser. There is no login, email, or billing.

## Stack

Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, Recharts.

## Project layout

- `app/` — dashboard routes
- `components/` — cards, filters, map, property detail
- `data/sales.json` — last ingested public listings
- `data/zhvi.json` — NC ZIP / county ZHVI used for Zillow estimates
- `data/extra-sources.json` — additional public and private calendars
- `scripts/ingest-public-sales.py` — pulls trustee/county HTML calendars
- `scripts/attach-zillow-and-sources.py` — ZHVI + extra sources
- `lib/data.ts` — maps that JSON into the UI
