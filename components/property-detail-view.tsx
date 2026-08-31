"use client";

import Link from "next/link";
import { useState } from "react";
import { ExternalLink, FileText, Lock } from "lucide-react";
import { toast } from "sonner";

import { AuctionMap } from "@/components/auction-map";
import { AuctionTimeline } from "@/components/auction-timeline";
import { AuctionTypeBadge } from "@/components/auction-type-badge";
import { FinancialAnalysis } from "@/components/financial-analysis";
import { FreeAd } from "@/components/free-ad";
import { MarketValueCard } from "@/components/market-value-card";
import { MlsComps } from "@/components/mls-comps";
import { MortgagePayoff } from "@/components/mortgage-payoff";
import { NearbyComps } from "@/components/nearby-comps";
import { PlanGate } from "@/components/plan-gate";
import { PropertyHeader } from "@/components/property-header";
import { PropertyPhotos } from "@/components/property-photos";
import { SaleLienHistory } from "@/components/sale-lien-history";
import { SourceBadge } from "@/components/source-badge";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { getSourceById } from "@/lib/data";
import {
  formatAuctionDate,
  formatAuctionTime,
  formatCurrency,
  formatNumber,
  formatParcelDate,
  formatRelative,
  propertyTypeLabel,
} from "@/lib/format";
import type { Auction } from "@/lib/types";
import { useAccount } from "@/lib/account-store";
import { hasFeature } from "@/lib/plans";
import { useWatchlist } from "@/lib/watchlist-context";

const DETAIL_TABS = [
  { value: "overview", label: "Overview" },
  { value: "timeline", label: "Timeline" },
  { value: "documents", label: "Documents" },
  { value: "notes", label: "Notes" },
  { value: "analysis", label: "Analysis" },
  { value: "history", label: "History" },
] as const;

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <dt className="text-sm text-slate-500">{label}</dt>
      <dd className="text-right text-sm font-medium text-slate-900">{value}</dd>
    </div>
  );
}

export function PropertyDetailView({ auction }: { auction: Auction }) {
  const source = getSourceById(auction.sourceId);
  const { getNotes, setNotes } = useWatchlist();
  const { plan, planInfo } = useAccount();
  const canOpenTabs = hasFeature(plan, "propertyDetails");
  const [tab, setTab] = useState("overview");
  const storedNotes = getNotes(auction.id);
  const [notes, setLocalNotes] = useState(storedNotes || auction.notes);

  function saveNotes() {
    setNotes(auction.id, notes);
    toast.success("Notes saved");
  }

  return (
    <div className="mx-auto max-w-[1200px]">
      <PropertyHeader auction={auction} />
      {planInfo.ads ? <div className="mb-6"><FreeAd /></div> : null}

      <div className={canOpenTabs ? "grid gap-6 lg:grid-cols-5" : undefined}>
        {canOpenTabs ? (
          <div className="lg:col-span-3">
            <PropertyPhotos auction={auction} />
          </div>
        ) : null}
        <Card
          className={`border border-slate-200 bg-white shadow-sm ring-0 ${
            canOpenTabs ? "lg:col-span-2" : ""
          }`}
        >
          <CardHeader className="border-b pb-3">
            <CardTitle className="text-sm font-semibold">
              Auction Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="divide-y divide-slate-100">
              <InfoRow
                label="Auction Type"
                value={<AuctionTypeBadge type={auction.auctionType} />}
              />
              <InfoRow
                label="Date"
                value={formatAuctionDate(auction.auctionDate)}
              />
              <InfoRow
                label="Time"
                value={formatAuctionTime(auction.auctionDate)}
              />
              <InfoRow label="Location" value={auction.location} />
              <InfoRow
                label="Starting Bid"
                value={formatCurrency(auction.startingBid)}
              />
              <InfoRow
                label="Current Bid"
                value={formatCurrency(auction.currentBid ?? auction.startingBid)}
              />
              <InfoRow
                label="Deposit (typical)"
                value={
                  auction.startingBid
                    ? formatCurrency(auction.deposit)
                    : "5% of bid or $750, whichever is greater"
                }
              />
              <InfoRow
                label="Status"
                value={<StatusBadge status={auction.status} />}
              />
              <InfoRow
                label="Source"
                value={
                  source ? (
                    <span className="inline-flex items-center gap-2">
                      {source.name}
                      <SourceBadge status={source.status} />
                    </span>
                  ) : (
                    "—"
                  )
                }
              />
            </dl>
            <a
              href={auction.originalNoticeUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              View Original Notice
              <ExternalLink className="size-3.5" />
            </a>
          </CardContent>
        </Card>
      </div>

      <Tabs
        value={tab}
        onValueChange={(value) => setTab(String(value))}
        className="mt-8"
      >
        <TabsList variant="line" className="w-full justify-start overflow-x-auto">
          {DETAIL_TABS.map((item) => (
            <TabsTrigger key={item.value} value={item.value}>
              {item.label}
              {canOpenTabs ? null : <Lock className="size-3 opacity-50" />}
            </TabsTrigger>
          ))}
        </TabsList>

        {canOpenTabs ? null : (
          <>
            {DETAIL_TABS.map((item) => (
              <TabsContent key={item.value} value={item.value} className="mt-6">
                <PlanGate feature="propertyDetails" title={item.label} />
              </TabsContent>
            ))}
          </>
        )}

        {canOpenTabs ? (
        <>
        <TabsContent value="overview" keepMounted className="mt-6">
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="border border-slate-200 bg-white shadow-sm ring-0">
              <CardHeader className="border-b pb-3">
                <CardTitle className="text-sm font-semibold">
                  Property Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <dl className="divide-y divide-slate-100">
                  <InfoRow
                    label="Type"
                    value={propertyTypeLabel(auction.propertyType)}
                  />
                  <InfoRow
                    label="Beds / Baths"
                    value={
                      auction.beds
                        ? `${auction.beds} / ${auction.baths}`
                        : "—"
                    }
                  />
                  <InfoRow
                    label="Square Feet"
                    value={auction.sqft ? formatNumber(auction.sqft) : "—"}
                  />
                  <InfoRow label="Lot Size" value={auction.lotSize} />
                  <InfoRow
                    label="Year Built"
                    value={auction.yearBuilt || "—"}
                  />
                  {auction.taxValue ? (
                    <InfoRow
                      label="Tax assessed"
                      value={formatCurrency(auction.taxValue)}
                    />
                  ) : null}
                  {auction.landValue ? (
                    <InfoRow
                      label="Land (tax card)"
                      value={formatCurrency(auction.landValue)}
                    />
                  ) : null}
                  {auction.improvementValue ? (
                    <InfoRow
                      label="Building (tax card)"
                      value={formatCurrency(auction.improvementValue)}
                    />
                  ) : null}
                  {auction.lastSaleDate ? (
                    <InfoRow
                      label="Last recorded sale"
                      value={formatParcelDate(auction.lastSaleDate)}
                    />
                  ) : null}
                  <InfoRow label="Zoning" value={auction.zoning} />
                  <InfoRow label="Parcel / SP #" value={auction.parcelId} />
                  {auction.caseNumber ? (
                    <InfoRow label="Case #" value={auction.caseNumber} />
                  ) : null}
                  {auction.bookPage && auction.bookPage !== "Not published" ? (
                    <InfoRow
                      label="Deed of trust book/page"
                      value={
                        <span className="inline-flex flex-col items-end">
                          <span>{auction.bookPage}</span>
                          <span className="text-xs font-normal text-slate-500">
                            Filing reference, not a loan balance
                          </span>
                        </span>
                      }
                    />
                  ) : null}
                  <InfoRow label="Occupancy" value={auction.occupancy} />
                  <InfoRow label="Condition" value={auction.condition} />
                </dl>
                {auction.taxValue ||
                auction.landValue ||
                auction.improvementValue ||
                auction.lastSaleDate ? (
                  <p className="pt-3 text-xs text-slate-500">
                    County tax card via NC OneMap — not a Zestimate. Parcel
                    matches can be wrong; confirm on county GIS.
                  </p>
                ) : null}
              </CardContent>
            </Card>

            <FinancialAnalysis
              auction={auction}
              compact
              onOpen={() => setTab("analysis")}
            />

            <Card className="border border-slate-200 bg-white shadow-sm ring-0">
              <CardHeader className="border-b pb-3">
                <CardTitle className="text-sm font-semibold">
                  Source Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <dl className="divide-y divide-slate-100">
                  <InfoRow label="Source" value={source?.name ?? "—"} />
                  <InfoRow
                    label="Type"
                    value={source ? <SourceBadge type={source.type} /> : "—"}
                  />
                  <InfoRow
                    label="Status"
                    value={
                      source ? <SourceBadge status={source.status} /> : "—"
                    }
                  />
                  <InfoRow
                    label="Last check"
                    value={source ? formatRelative(source.lastCheck) : "—"}
                  />
                  {source?.url ? (
                    <InfoRow
                      label="Source URL"
                      value={
                        <a
                          href={source.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-blue-600 hover:text-blue-700"
                        >
                          Open calendar
                        </a>
                      }
                    />
                  ) : null}
                  <InfoRow
                    label="Last verified"
                    value={formatRelative(auction.lastVerified)}
                  />
                </dl>
                {source ? (
                  <Link
                    href="/sources"
                    className="mt-4 inline-flex text-sm font-medium text-blue-600 hover:text-blue-700"
                  >
                    Manage sources
                  </Link>
                ) : null}
              </CardContent>
            </Card>
          </div>

          <div className="mt-4">
            <PlanGate feature="avm" title="Estimated market value">
              <MarketValueCard auction={auction} />
            </PlanGate>
          </div>

          <div className="mt-4">
            <NearbyComps auction={auction} />
          </div>

          <Card className="mt-4 overflow-hidden border border-slate-200 bg-white shadow-sm ring-0">
            <CardHeader className="border-b py-3">
              <CardTitle className="text-sm font-semibold">Map</CardTitle>
            </CardHeader>
            <AuctionMap auctions={[auction]} className="h-72" />
          </Card>
        </TabsContent>

        <TabsContent value="timeline" keepMounted className="mt-6">
          <Card className="border border-slate-200 bg-white p-6 shadow-sm ring-0">
            <AuctionTimeline events={auction.timeline} />
          </Card>
        </TabsContent>

        <TabsContent value="documents" keepMounted className="mt-6">
          <Card className="border border-slate-200 bg-white shadow-sm ring-0">
            <CardContent className="divide-y divide-slate-100 p-0">
              {auction.documents.map((doc) => (
                <div
                  key={doc.name}
                  className="flex items-center justify-between gap-4 px-5 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex size-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                      <FileText className="size-4" />
                    </span>
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {doc.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {doc.type} · {formatAuctionDate(doc.date)}
                      </p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" disabled>
                    Preview
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notes" keepMounted className="mt-6">
          <Card className="border border-slate-200 bg-white shadow-sm ring-0">
            <CardHeader className="border-b pb-3">
              <CardTitle className="text-sm font-semibold">
                Research notes
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-4">
              <Textarea
                value={notes}
                onChange={(event) => setLocalNotes(event.target.value)}
                placeholder="Add notes about condition, title risk, comps, or bid strategy…"
                className="min-h-40 bg-white"
              />
              <Button onClick={saveNotes}>Save notes</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analysis" keepMounted className="mt-6">
          <div className="grid gap-4 lg:grid-cols-2">
            <FinancialAnalysis auction={auction} />
            <div className="space-y-4">
              <Card className="border border-slate-200 bg-white shadow-sm ring-0">
                <CardHeader className="border-b pb-3">
                  <CardTitle className="text-sm font-semibold">
                    Bid framing
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 pt-4 text-sm text-slate-600">
                  <p>
                    Run your own ARV in the calculator. Investor and Pro also
                    show an in-app estimate from tax records or ZHVI — still not
                    a live Zestimate.{" "}
                    <a
                      href={auction.zillowUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-blue-600 hover:text-blue-700"
                    >
                      Check Zillow
                    </a>
                    .
                  </p>
                  <p>
                    Trustee calendars do not publish rehab, equity, or mortgage
                    payoff. Confirm occupancy, title, and municipal liens before
                    bidding.
                  </p>
                </CardContent>
              </Card>
              <NearbyComps auction={auction} />
              <PlanGate feature="mlsComps" title="MLS-style comps">
                <MlsComps auction={auction} />
              </PlanGate>
              <PlanGate feature="payoff" title="Mortgage payoff">
                <MortgagePayoff auction={auction} />
              </PlanGate>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="history" keepMounted className="mt-6">
          <Card className="border border-slate-200 bg-white p-6 shadow-sm ring-0">
            <p className="mb-4 text-sm text-slate-600">
              Auction history from this ingest and the county tax card when a
              parcel match exists. Deed of trust book/page is a filing reference
              to confirm with the trustee — not a published loan balance.
            </p>
            <ol className="space-y-4">
              {auction.history.map((event) => (
                <li key={`${event.date}-${event.label}`}>
                  <p className="text-sm font-medium text-slate-900">
                    {event.label}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatRelative(event.date)}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">{event.detail}</p>
                </li>
              ))}
            </ol>
          </Card>
          <div className="mt-4">
            <PlanGate feature="saleLienHistory" title="Sale and lien history">
              <SaleLienHistory auction={auction} />
            </PlanGate>
          </div>
        </TabsContent>
        </>
        ) : null}
      </Tabs>
    </div>
  );
}
