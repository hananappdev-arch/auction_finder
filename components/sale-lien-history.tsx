"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { parseMoney } from "@/lib/deal-calculator";
import {
  formatMoney,
  formatParcelDate,
} from "@/lib/format";
import { usePropertyResearch } from "@/lib/property-research-store";
import type { Auction } from "@/lib/types";

export function SaleLienHistory({ auction }: { auction: Auction }) {
  const { research, addLien, removeLien } = usePropertyResearch(auction.id);
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");

  const lienTotal = research.liens.reduce((sum, lien) => sum + lien.amount, 0);

  function submitLien() {
    const name = label.trim();
    const dollars = parseMoney(amount);
    if (!name || !dollars) return;
    addLien({ label: name, amount: dollars, date: date.trim() });
    setLabel("");
    setAmount("");
    setDate("");
  }

  return (
    <Card className="border border-slate-200 bg-white shadow-sm ring-0">
      <CardHeader className="border-b pb-3">
        <CardTitle className="text-sm font-semibold text-slate-900">
          Sale and lien history
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 pt-4">
        <p className="text-xs text-slate-500">
          Public trustee calendars do not publish a full chain of title or
          municipal liens. Record what you confirm with the county and the
          trustee. Live ATTOM/RentCast history appears when an API key is set.
        </p>
        {auction.lastSaleDate ? (
          <p className="text-sm text-slate-600">
            Last recorded parcel sale:{" "}
            <span className="font-medium text-slate-900">
              {formatParcelDate(auction.lastSaleDate)}
            </span>
          </p>
        ) : (
          <p className="text-sm text-slate-500">
            No last-sale date on the county tax card match.
          </p>
        )}
        <div>
          <p className="text-xs font-medium text-slate-500">
            Research liens (your notes)
            {lienTotal ? ` · ${formatMoney(lienTotal)}` : ""}
          </p>
          {research.liens.length === 0 ? (
            <p className="mt-1 text-sm text-slate-500">
              No liens recorded yet.
            </p>
          ) : (
            <ul className="mt-2 divide-y divide-slate-100">
              {research.liens.map((lien) => (
                <li
                  key={lien.id}
                  className="flex items-center justify-between gap-2 py-2"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      {lien.label}
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatMoney(lien.amount)}
                      {lien.date ? ` · ${lien.date}` : ""}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    aria-label={`Remove ${lien.label}`}
                    onClick={() => removeLien(lien.id)}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            <div className="space-y-1">
              <Label htmlFor={`${auction.id}-lien-label`} className="text-xs">
                Lien / obligation
              </Label>
              <Input
                id={`${auction.id}-lien-label`}
                value={label}
                onChange={(event) => setLabel(event.target.value)}
                placeholder="Tax, HOA, judgment…"
                className="h-8 bg-white"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor={`${auction.id}-lien-amt`} className="text-xs">
                Amount
              </Label>
              <Input
                id={`${auction.id}-lien-amt`}
                type="number"
                min={0}
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                className="h-8 bg-white"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor={`${auction.id}-lien-date`} className="text-xs">
                Date (optional)
              </Label>
              <Input
                id={`${auction.id}-lien-date`}
                value={date}
                onChange={(event) => setDate(event.target.value)}
                placeholder="2024-06-01"
                className="h-8 bg-white"
              />
            </div>
          </div>
          <Button type="button" size="sm" className="mt-2" onClick={submitLien}>
            Add lien
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
