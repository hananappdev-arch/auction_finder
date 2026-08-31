"use client";

import { useState } from "react";
import { Bookmark, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  describeFilters,
  useSavedSearches,
} from "@/lib/saved-searches";
import type { AuctionFilters } from "@/lib/types";

export function SavedSearches({
  filters,
  onLoad,
}: {
  filters: AuctionFilters;
  onLoad: (filters: AuctionFilters) => void;
}) {
  const { searches, save, remove, match } = useSavedSearches();
  const [name, setName] = useState("");
  const [open, setOpen] = useState(false);
  const current = match(filters);
  const placeholder = describeFilters(filters);

  function handleSave() {
    const entry = save(name, filters);
    setName("");
    toast.success(`Saved “${entry.name}”`);
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button type="button" variant="outline" className="h-10" />
        }
      >
        <Bookmark className={`size-4 ${current ? "fill-current" : ""}`} />
        Saved
        {searches.length > 0 ? (
          <span className="rounded-full bg-slate-100 px-1.5 text-xs tabular-nums text-slate-600">
            {searches.length}
          </span>
        ) : null}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80">
        <PopoverHeader>
          <PopoverTitle>Saved searches</PopoverTitle>
          <PopoverDescription>
            Named filter presets stay in this browser until you delete them.
          </PopoverDescription>
        </PopoverHeader>
        <div className="flex gap-2">
          <Input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder={placeholder}
            className="h-8 bg-white"
            aria-label="Search name"
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                handleSave();
              }
            }}
          />
          <Button
            type="button"
            size="sm"
            className="shrink-0"
            onClick={handleSave}
          >
            {current ? "Update" : "Save"}
          </Button>
        </div>
        {searches.length === 0 ? (
          <p className="px-0.5 text-xs text-slate-500">
            No saved searches yet. Set filters, then save them here.
          </p>
        ) : (
          <ul className="max-h-56 space-y-1 overflow-y-auto">
            {searches.map((search) => {
              const active = current?.id === search.id;
              return (
                <li
                  key={search.id}
                  className={`flex items-start gap-1 rounded-md px-1 py-1 ${
                    active ? "bg-slate-100" : ""
                  }`}
                >
                  <button
                    type="button"
                    className="min-w-0 flex-1 rounded-md px-1.5 py-1 text-left hover:bg-slate-100"
                    onClick={() => {
                      onLoad(search.filters);
                      setOpen(false);
                      toast.success(`Loaded “${search.name}”`);
                    }}
                  >
                    <p className="truncate text-sm font-medium text-slate-900">
                      {search.name}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {describeFilters(search.filters)}
                    </p>
                  </button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    className="mt-0.5 text-slate-500 hover:text-red-600"
                    aria-label={`Delete ${search.name}`}
                    onClick={() => {
                      remove(search.id);
                      toast.success("Deleted saved search");
                    }}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  );
}
