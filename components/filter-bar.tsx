"use client";

import { useState, useTransition } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";

import { SavedSearches } from "@/components/saved-searches";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AUCTION_TYPES,
  BID_PUBLISHED,
  DATE_RANGES,
  PRICE_RANGES,
  PROPERTY_TYPES,
  SORT_OPTIONS,
  TAX_VALUE_RANGES,
  YEAR_BUILT_RANGES,
} from "@/lib/constants";
import { COUNTIES, citiesForCounty } from "@/lib/data";
import { useAuctionFilters } from "@/lib/filter-store";
import { countActiveFilters, isDefaultFilters } from "@/lib/filters";
import type { AuctionFilters } from "@/lib/types";

function FilterSelect({
  value,
  onChange,
  placeholder,
  items,
  widthClass = "w-[150px]",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  items: readonly { value: string; label: string }[] | readonly string[];
  widthClass?: string;
}) {
  const options = [
    { value: "all", label: placeholder },
    ...items.map((item) =>
      typeof item === "string" ? { value: item, label: item } : item
    ),
  ];

  return (
    <Select
      value={value}
      items={options}
      modal={false}
      onValueChange={(next) => {
        if (next) onChange(String(next));
      }}
    >
      <SelectTrigger className={`${widthClass} bg-white`}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false} align="start">
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

const CHIP_LABELS: { key: keyof AuctionFilters; all: string; prefix?: string }[] = [
  { key: "county", all: "all" },
  { key: "city", all: "all" },
  { key: "auctionType", all: "all" },
  { key: "date", all: "all" },
  { key: "price", all: "all" },
  { key: "yearBuilt", all: "all", prefix: "Built" },
  { key: "propertyType", all: "all" },
  { key: "bidPublished", all: "all" },
  { key: "tax", all: "all" },
];

function chipText(key: keyof AuctionFilters, value: string): string {
  const lists = {
    auctionType: AUCTION_TYPES,
    date: DATE_RANGES,
    price: PRICE_RANGES,
    yearBuilt: YEAR_BUILT_RANGES,
    propertyType: PROPERTY_TYPES,
    bidPublished: BID_PUBLISHED,
    tax: TAX_VALUE_RANGES,
  } as const;
  if (key in lists) {
    const match = lists[key as keyof typeof lists].find((item) => item.value === value);
    if (match) return match.label;
  }
  return value;
}

export function FilterBar({
  showSearch = true,
  showSort = true,
  action,
}: {
  showSearch?: boolean;
  showSort?: boolean;
  action?: React.ReactNode;
}) {
  const [, startTransition] = useTransition();
  const { filters, update, clear, replace } = useAuctionFilters();
  const [query, setQuery] = useState(filters.q);
  const [prevQ, setPrevQ] = useState(filters.q);
  const cityOptions = citiesForCounty(filters.county);
  const needsMore =
    filters.propertyType !== "all" ||
    filters.bidPublished !== "all" ||
    filters.tax !== "all";
  const [showMore, setShowMore] = useState(needsMore);
  const [prevNeedsMore, setPrevNeedsMore] = useState(needsMore);

  if (filters.q !== prevQ) {
    setPrevQ(filters.q);
    setQuery(filters.q);
  }
  if (needsMore !== prevNeedsMore) {
    setPrevNeedsMore(needsMore);
    if (needsMore) setShowMore(true);
  }

  function patch(next: Partial<AuctionFilters>) {
    startTransition(() => {
      update(next);
    });
  }

  const active = countActiveFilters(filters);
  const canClear = !isDefaultFilters(filters) || query !== filters.q;
  const chips = CHIP_LABELS.filter(({ key, all }) => filters[key] && filters[key] !== all);

  return (
    <div className="space-y-3">
      {showSearch ? (
        <form
          className="flex flex-col gap-2 sm:flex-row"
          onSubmit={(event) => {
            event.preventDefault();
            patch({ q: query });
          }}
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search address, city, ZIP, parcel, or year built"
              className="h-10 bg-white pl-9"
            />
          </div>
          <Button type="submit" variant="default" className="h-10 px-4">
            Search
            {active > 0 ? (
              <span className="ml-1 rounded-full bg-white/20 px-1.5 text-xs tabular-nums">
                {active}
              </span>
            ) : null}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-10"
            disabled={!canClear}
            onClick={() => {
              setQuery("");
              startTransition(() => {
                clear();
              });
            }}
          >
            <X className="size-4" />
            Clear
          </Button>
          <SavedSearches
            filters={filters}
            onLoad={(next) => {
              setQuery(next.q);
              startTransition(() => {
                replace(next);
              });
            }}
          />
          {action}
        </form>
      ) : (
        <div className="flex justify-end gap-2">
          <SavedSearches
            filters={filters}
            onLoad={(next) => {
              setQuery(next.q);
              startTransition(() => {
                replace(next);
              });
            }}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!canClear}
            onClick={() => {
              setQuery("");
              startTransition(() => {
                clear();
              });
            }}
          >
            <X className="size-4" />
            Clear
          </Button>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <FilterSelect
          value={filters.county}
          onChange={(county) => {
            const cities = citiesForCounty(county);
            const city =
              filters.city !== "all" && cities.includes(filters.city)
                ? filters.city
                : "all";
            patch({ county, city });
          }}
          placeholder="County"
          items={COUNTIES}
        />
        <FilterSelect
          value={cityOptions.includes(filters.city) ? filters.city : "all"}
          onChange={(city) => patch({ city })}
          placeholder="City"
          items={cityOptions}
        />
        <FilterSelect
          value={filters.auctionType}
          onChange={(auctionType) => patch({ auctionType })}
          placeholder="Auction type"
          items={AUCTION_TYPES}
          widthClass="w-[160px]"
        />
        <FilterSelect
          value={filters.date}
          onChange={(date) => patch({ date })}
          placeholder="Auction date"
          items={DATE_RANGES}
          widthClass="w-[150px]"
        />
        <FilterSelect
          value={filters.price}
          onChange={(price) => patch({ price })}
          placeholder="Opening bid"
          items={PRICE_RANGES}
          widthClass="w-[150px]"
        />
        <FilterSelect
          value={filters.yearBuilt}
          onChange={(yearBuilt) => patch({ yearBuilt })}
          placeholder="Year built"
          items={YEAR_BUILT_RANGES}
          widthClass="w-[150px]"
        />
        {showMore ? (
          <>
            <FilterSelect
              value={filters.propertyType}
              onChange={(propertyType) => patch({ propertyType })}
              placeholder="Property type"
              items={PROPERTY_TYPES}
              widthClass="w-[160px]"
            />
            <FilterSelect
              value={filters.bidPublished}
              onChange={(bidPublished) => patch({ bidPublished })}
              placeholder="Published bid"
              items={BID_PUBLISHED}
              widthClass="w-[180px]"
            />
            <FilterSelect
              value={filters.tax}
              onChange={(tax) => patch({ tax })}
              placeholder="Tax value"
              items={TAX_VALUE_RANGES}
              widthClass="w-[170px]"
            />
          </>
        ) : null}
        <Button
          variant="ghost"
          size="sm"
          className="text-slate-600"
          onClick={() => setShowMore((value) => !value)}
        >
          <SlidersHorizontal className="size-3.5" />
          {showMore ? "Fewer filters" : "More"}
        </Button>
        {showSort ? (
          <div className="ml-auto">
            <FilterSelect
              value={filters.sort}
              onChange={(sort) => patch({ sort })}
              placeholder="Sort"
              items={SORT_OPTIONS}
              widthClass="w-[160px]"
            />
          </div>
        ) : null}
      </div>

      {chips.length > 0 || filters.q ? (
        <div className="flex flex-wrap gap-1.5">
          {filters.q ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                patch({ q: "" });
              }}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-xs text-slate-600 hover:border-slate-300"
            >
              “{filters.q}”
              <X className="size-3" />
            </button>
          ) : null}
          {chips.map(({ key, prefix }) => (
            <button
              key={key}
              type="button"
              onClick={() => patch({ [key]: "all" })}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-xs text-slate-600 hover:border-slate-300"
            >
              {prefix ? `${prefix} ` : ""}
              {chipText(key, filters[key])}
              <X className="size-3" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
