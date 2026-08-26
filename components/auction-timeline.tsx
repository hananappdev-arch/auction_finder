import { formatAuctionDate, formatAuctionTime } from "@/lib/format";
import type { TimelineEvent } from "@/lib/types";

export function AuctionTimeline({ events }: { events: TimelineEvent[] }) {
  return (
    <ol className="relative space-y-0 border-l border-slate-200 pl-6">
      {events.map((event, index) => (
        <li key={`${event.date}-${event.title}`} className="relative pb-6 last:pb-0">
          <span
            className={
              index === events.length - 1
                ? "absolute top-1.5 -left-[25px] size-2.5 rounded-full bg-blue-600 ring-4 ring-blue-50"
                : "absolute top-1.5 -left-[25px] size-2.5 rounded-full bg-slate-300 ring-4 ring-white"
            }
          />
          <p className="text-sm font-medium text-slate-900">{event.title}</p>
          <p className="mt-0.5 text-xs text-slate-500">
            {formatAuctionDate(event.date)} · {formatAuctionTime(event.date)}
          </p>
          <p className="mt-1 text-sm text-slate-600">{event.description}</p>
        </li>
      ))}
    </ol>
  );
}
