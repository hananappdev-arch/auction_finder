"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { SourceBadge } from "@/components/source-badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getSources } from "@/lib/data";
import { formatRelative } from "@/lib/format";
import type { DataSource, SourceType } from "@/lib/types";

export default function SourcesPage() {
  const [sources, setSources] = useState<DataSource[]>(getSources());
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState<SourceType>("County");
  const [url, setUrl] = useState("");

  function addSource() {
    if (!name.trim()) {
      toast.error("Source name is required");
      return;
    }
    const next: DataSource = {
      id: `src-${Date.now()}`,
      name: name.trim(),
      type,
      status: "manual",
      lastCheck: new Date().toISOString(),
      listings: 0,
      errors: 0,
      url: url.trim() || "#",
      enabled: true,
    };
    setSources((current) => [next, ...current]);
    setOpen(false);
    setName("");
    setUrl("");
    toast.success("Source added");
  }

  return (
    <div className="mx-auto max-w-[1200px]">
      <PageHeader
        title="Sources"
        description="County, government, and trustee calendars used for this snapshot. Counts are live sale cards, not dropdown totals."
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus className="size-4" />
            Add Source
          </Button>
        }
      />

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="pl-4">Source Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Last Check</TableHead>
              <TableHead>Calendar</TableHead>
              <TableHead className="text-right">Listings</TableHead>
              <TableHead className="pr-4 text-right">Errors</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sources.map((source) => (
              <TableRow key={source.id}>
                <TableCell className="pl-4">
                  <p className="font-medium text-slate-900">{source.name}</p>
                  {source.notes ? (
                    <p className="mt-0.5 max-w-md text-xs leading-snug text-slate-500">
                      {source.notes}
                    </p>
                  ) : null}
                </TableCell>
                <TableCell>
                  <SourceBadge type={source.type} />
                </TableCell>
                <TableCell>
                  <SourceBadge status={source.status} />
                </TableCell>
                <TableCell className="text-slate-500">
                  {formatRelative(source.lastCheck)}
                </TableCell>
                <TableCell>
                  {source.url && source.url !== "#" ? (
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm font-medium text-blue-600 hover:text-blue-700"
                    >
                      Open
                    </a>
                  ) : (
                    <span className="text-slate-400">—</span>
                  )}
                </TableCell>
                <TableCell className="text-right">{source.listings}</TableCell>
                <TableCell className="pr-4 text-right">
                  <span className={source.errors ? "font-medium text-red-600" : "text-slate-500"}>
                    {source.errors}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add source</DialogTitle>
            <DialogDescription>
              Register a county clerk, tax office, or trustee calendar. Refresh
              listings locally with <code>python3 scripts/ingest-public-sales.py</code>.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="source-name">Source name</Label>
              <Input
                id="source-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Johnston County Clerk"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Type</Label>
              <Select
                value={type}
                onValueChange={(value) => {
                  if (value) setType(value as SourceType);
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="County">County</SelectItem>
                  <SelectItem value="Government">Government</SelectItem>
                  <SelectItem value="Auction Company">Auction Company</SelectItem>
                  <SelectItem value="Realtor">Realtor</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="source-url">URL</Label>
              <Input
                id="source-url"
                value={url}
                onChange={(event) => setUrl(event.target.value)}
                placeholder="https://"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={addSource}>Add Source</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
