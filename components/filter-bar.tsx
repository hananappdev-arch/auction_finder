"use client";

import { useState, useTransition } from "react";
import { Filter, Search, SlidersHorizontal, X } from "lucide-react";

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
  DATE_RANGES,
  PRICE_RANGES,
  PROPERTY_TYPES,
  SORT_OPTIONS,
} from "@/lib/constants";
import { CITIES, COUNTIES } from "@/lib/data";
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
  const { filters, update, clear } = useAuctionFilters();
  const [query, setQuery] = useState(filters.q);
  const [prevQ, setPrevQ] = useState(filters.q);
  const needsMore = filters.city !== "all" || filters.propertyType !== "all";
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
              placeholder="Search address, city, county, ZIP, parcel ID..."
              className="h-10 bg-white pl-9"
            />
          </div>
          <Button type="submit" variant="default" className="h-10">
            <Filter className="size-4" />
            Search
            {active > 0 ? (
              <span className="ml-1 rounded-full bg-white/20 px-1.5 text-xs">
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
            Clear filters
          </Button>
          {action}
        </form>
      ) : (
        <div className="flex justify-end">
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
            Clear filters
          </Button>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <FilterSelect
          value={filters.county}
          onChange={(county) => patch({ county })}
          placeholder="County"
          items={COUNTIES}
        />
        <FilterSelect
          value={filters.auctionType}
          onChange={(auctionType) => patch({ auctionType })}
          placeholder="Auction Type"
          items={AUCTION_TYPES}
          widthClass="w-[170px]"
        />
        <FilterSelect
          value={filters.date}
          onChange={(date) => patch({ date })}
          placeholder="Auction Date"
          items={DATE_RANGES}
          widthClass="w-[160px]"
        />
        <FilterSelect
          value={filters.price}
          onChange={(price) => patch({ price })}
          placeholder="Price Range"
          items={PRICE_RANGES}
          widthClass="w-[170px]"
        />
        {showMore ? (
          <>
            <FilterSelect
              value={filters.city}
              onChange={(city) => patch({ city })}
              placeholder="City"
              items={CITIES}
            />
            <FilterSelect
              value={filters.propertyType}
              onChange={(propertyType) => patch({ propertyType })}
              placeholder="Property Type"
              items={PROPERTY_TYPES}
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
          {showMore ? "Fewer filters" : "More filters"}
        </Button>
        {showSort ? (
          <div className="ml-auto">
            <FilterSelect
              value={filters.sort}
              onChange={(sort) => patch({ sort })}
              placeholder="Sort"
              items={SORT_OPTIONS}
              widthClass="w-[170px]"
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
