# NC Auction Finder

A research dashboard for upcoming North Carolina foreclosure auctions. Listings are pulled from public trustee and county calendars — not invented inventory.

Guilford County is a good example of why that matters: Brock & Scott’s county dropdown shows a file count, but the actual sale cards, Hutchens Law Firm’s pending-sales grid, and other substitute-trustee notices are different sets. This app shows the sale cards.

## What is included

- **Dashboard, Auctions, Map, Calendar, Watchlist, Properties, Sources, Analytics, Settings**
- Property detail with the published case / SP number, deed-of-trust book/page, and a link back to the original calendar
- No stock house photos — trustee calendars do not publish listing photography
- Opening bid of **Not published** when the trustee has not posted a figure (common in NC; often confirmed the morning of sale)

## Sources checked

| Source | Type | URL |
| --- | --- | --- |
| Brock & Scott PLLC | Substitute trustee | [NC foreclosure sales](https://www.brockandscott.com/foreclosure-sales/?_sft_foreclosure_state=nc) |
| Hutchens Law Firm | Substitute trustee | [Pending NC sales](https://sales.hutchenslawfirm.com/NCfcSalesList.aspx) |
| The Ingle Firm | Substitute trustee | [Sales calendar](https://www.theinglefirm.com/Sales.aspx) |
| Anchor Trustee / NoticeRegistry | Legal notice | [NC foreclosure notices](https://www.noticeregistry.com/north-carolina/category/foreclosure) |
| Guilford County Tax | County | [Foreclosures](https://www.guilfordcountync.gov/government/departments-and-agencies/tax-department/foreclosures) |
| Zacchaeus Legal Services | Tax-sale counsel | [Listings](https://zls-nc.com/listings) |
| LOGS Legal Group | Firm dashboard | [NC sales report](https://www.logs.com/nc-upcoming-sales-report.html) |
| NC Judicial Branch | Clerks of court | [nccourts.gov](https://www.nccourts.gov) |

ZLS tax-sale parcels sit behind an on-site disclaimer (Blazor app). LOGS is a Power BI report. Those sources are registered so you can open them, but individual parcels are not copied unless they appear on a public HTML calendar.

Refresh the snapshot:

```bash
python3 scripts/ingest-public-sales.py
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

Watchlist stars and settings persist in `localStorage` in this browser. There is no login, email, or billing.

## Stack

Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, Recharts.

## Project layout

- `app/` — dashboard routes
- `components/` — cards, filters, map, property detail
- `data/sales.json` — last ingested public listings
- `scripts/ingest-public-sales.py` — pulls trustee/county HTML calendars
- `lib/data.ts` — maps that JSON into the UI
