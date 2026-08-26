# NC Auction Finder

A private research dashboard for finding and tracking North Carolina property auctions — foreclosures, tax sales, sheriff sales, estate sales, and online listings.

This first slice is UI + navigation with realistic mock data. It is built so watchlist and settings can later move behind a multi-user API. There is no authentication, scraping, email, or billing yet.

## Features

- **Dashboard** — KPIs, upcoming auctions, watchlist, recently added/updated, NC map preview
- **Auctions** — search, county/city/type/date/price filters, sortable cards
- **Property detail** — photos, auction info, financial analysis, timeline, documents, notes, source, map
- **Map** — statewide Leaflet map with markers, clusters, and property preview
- **Calendar** — month / week / day views
- **Watchlist** — compact table with export
- **Properties** — inventory table of the same listings
- **Sources** — data-provider table plus add-source dialog
- **Analytics** — volume, type mix, county concentration, trends
- **Settings** — default county, radius, date range, notifications, source toggles

Watchlist stars and settings persist in `localStorage` in this browser.

## Stack

Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, Recharts, Leaflet.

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

## Project layout

- `app/` — routes for each dashboard page
- `components/` — reusable UI (`AuctionCard`, `FilterBar`, `FinancialAnalysis`, map, etc.)
- `lib/data.ts` — mock auctions and sources (swap this module for API calls later)
- `lib/watchlist-context.tsx` / `lib/settings-context.tsx` — client state ready to back with a user profile
