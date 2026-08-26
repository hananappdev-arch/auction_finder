"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { Filter, Search, SlidersHorizontal } from "lucide-react";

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
  CITIES,
  COUNTIES,
  DATE_RANGES,
  PRICE_RANGES,
  PROPERTY_TYPES,
  SORT_OPTIONS,
} from "@/lib/constants";
import {
  countActiveFilters,
  filtersFromSearchParams,
  filtersToSearchParams,
} from "@/lib/filters";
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
  const options = items.map((item) =>
    typeof item === "string" ? { value: item, label: item } : item
  );

  return (
    <Select
      value={value}
      onValueChange={(next) => {
        if (next) onChange(next);
      }}
    >
      <SelectTrigger className={`${widthClass} bg-white`}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">{placeholder}</SelectItem>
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
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();
  const filters = filtersFromSearchParams(searchParams);
  const [query, setQuery] = useState(filters.q);
  const [showMore, setShowMore] = useState(
    filters.city !== "all" || filters.propertyType !== "all"
  );

  function push(next: AuctionFilters) {
    const params = filtersToSearchParams(next);
    const qs = params.toString();
    startTransition(() => {
      router.replace(qs ? `?${qs}` : "?", { scroll: false });
    });
  }

  function update(patch: Partial<AuctionFilters>) {
    push({ ...filters, ...patch });
  }

  const active = countActiveFilters(filters);

  return (
    <div className="space-y-3">
      {showSearch ? (
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") update({ q: query });
              }}
              placeholder="Search address, city, county, ZIP, parcel ID..."
              className="h-10 bg-white pl-9"
            />
          </div>
          <Button
            variant="default"
            className="h-10"
            onClick={() => update({ q: query })}
          >
            <Filter className="size-4" />
            Filters
            {active > 0 ? (
              <span className="ml-1 rounded-full bg-white/20 px-1.5 text-xs">
                {active}
              </span>
            ) : null}
          </Button>
          {action}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <FilterSelect
          value={filters.county}
          onChange={(county) => update({ county })}
          placeholder="County"
          items={COUNTIES}
        />
        <FilterSelect
          value={filters.auctionType}
          onChange={(auctionType) => update({ auctionType })}
          placeholder="Auction Type"
          items={AUCTION_TYPES}
          widthClass="w-[170px]"
        />
        <FilterSelect
          value={filters.date}
          onChange={(date) => update({ date })}
          placeholder="Auction Date"
          items={DATE_RANGES}
          widthClass="w-[160px]"
        />
        <FilterSelect
          value={filters.price}
          onChange={(price) => update({ price })}
          placeholder="Price Range"
          items={PRICE_RANGES}
          widthClass="w-[170px]"
        />
        {showMore ? (
          <>
            <FilterSelect
              value={filters.city}
              onChange={(city) => update({ city })}
              placeholder="City"
              items={CITIES}
            />
            <FilterSelect
              value={filters.propertyType}
              onChange={(propertyType) => update({ propertyType })}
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
              onChange={(sort) => update({ sort })}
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
