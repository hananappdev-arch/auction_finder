"use client";

import { Gavel, Percent, CircleDollarSign, BadgeCheck } from "lucide-react";
import { CartesianGrid, Cell, Line, LineChart, Pie, PieChart, XAxis, YAxis } from "recharts";

import { KpiCard } from "@/components/kpi-card";
import { PageHeader } from "@/components/page-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { getAnalyticsData } from "@/lib/data";
import { formatCurrency, formatNumber } from "@/lib/format";

const trendConfig = {
  auctions: { label: "Auctions", color: "#2563eb" },
  sold: { label: "Sold", color: "#059669" },
} satisfies ChartConfig;

const typeColors = [
  "#2563eb",
  "#0ea5e9",
  "#d97706",
  "#059669",
  "#6366f1",
  "#94a3b8",
];

export default function AnalyticsPage() {
  const data = getAnalyticsData();
  const typeConfig = Object.fromEntries(
    data.byType.map((row, index) => [
      row.type,
      { label: row.type, color: typeColors[index % typeColors.length] },
    ])
  ) satisfies ChartConfig;

  const maxCounty = Math.max(...data.byCounty.map((row) => row.value));

  return (
    <div className="mx-auto max-w-[1400px] space-y-6">
      <PageHeader
        title="Analytics"
        description="Volume, pricing, and mix across the current North Carolina dataset."
      />

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Total Auctions"
          value={formatNumber(data.total)}
          icon={<Gavel className="size-4" />}
        />
        <KpiCard
          label="Sold Auctions"
          value={formatNumber(data.sold)}
          icon={<BadgeCheck className="size-4" />}
        />
        <KpiCard
          label="Avg. published bid"
          value={formatCurrency(data.avgBid, true)}
          icon={<CircleDollarSign className="size-4" />}
        />
        <KpiCard
          label="Cancellation Rate"
          value={`${data.cancellationRate}%`}
          icon={<Percent className="size-4" />}
        />
      </section>

      <section className="grid gap-4 lg:grid-cols-5">
        <Card className="border border-slate-200 bg-white shadow-sm ring-0 lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Auction Trends</CardTitle>
            <CardDescription>
              Scheduled sale dates in the current public snapshot — not historical sold volume
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={trendConfig} className="aspect-auto h-[280px] w-full">
              <LineChart data={data.trend} margin={{ left: 4, right: 8, top: 8, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} width={32} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line
                  type="monotone"
                  dataKey="auctions"
                  stroke="#2563eb"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="sold"
                  stroke="#059669"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="border border-slate-200 bg-white shadow-sm ring-0 lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Auctions by Type</CardTitle>
            <CardDescription>Share of the current inventory</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={typeConfig} className="mx-auto aspect-square h-64 w-full max-h-64">
              <PieChart>
                <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                <Pie
                  data={data.byType}
                  dataKey="value"
                  nameKey="type"
                  innerRadius={58}
                  outerRadius={88}
                  strokeWidth={3}
                >
                  {data.byType.map((entry, index) => (
                    <Cell
                      key={entry.type}
                      fill={typeColors[index % typeColors.length]}
                    />
                  ))}
                </Pie>
              </PieChart>
            </ChartContainer>
            <ul className="mt-2 space-y-1.5">
              {data.byType.map((row, index) => (
                <li
                  key={row.type}
                  className="flex items-center justify-between text-sm"
                >
                  <span className="flex items-center gap-2 text-slate-600">
                    <span
                      className="size-2 rounded-full"
                      style={{ background: typeColors[index % typeColors.length] }}
                    />
                    {row.type}
                  </span>
                  <span className="font-medium text-slate-900">{row.value}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </section>

      <Card className="border border-slate-200 bg-white shadow-sm ring-0">
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Auctions by County</CardTitle>
          <CardDescription>Where inventory is concentrated</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {data.byCounty.map((row) => (
            <div key={row.county} className="grid grid-cols-[8rem_1fr_2rem] items-center gap-3">
              <span className="text-sm text-slate-600">{row.county}</span>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-blue-600"
                  style={{ width: `${(row.value / maxCounty) * 100}%` }}
                />
              </div>
              <span className="text-right text-sm font-medium text-slate-900">
                {row.value}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
