"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { ReelSpinner } from "@/components/game/ReelSpinner";
import { localIsoDate } from "@/lib/dates";
import type { ArchiveDay } from "@/lib/game/days";

/** "Mon 10 Nov" for a YYYY-MM-DD date, whatever the viewer's time zone. */
const shortDate = (date: string) => {
  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(
    new Date(Date.UTC(year, month - 1, day)),
  );
};

/** A daily's archive: every day so far, newest first, with how this device did on each. */
export function DayList({
  load,
  loading,
  empty,
}: {
  /** The game's days up to today, newest first. */
  load: () => Promise<ArchiveDay[]>;
  loading: string;
  empty: string;
}) {
  const [list, setList] = useState<{ days: ArchiveDay[]; today: string } | null>(null);

  useEffect(() => {
    const today = localIsoDate();
    load().then(
      (days) => setList({ days, today }),
      () => setList({ days: [], today }),
    );
  }, [load]);

  if (list === null) {
    return (
      <p className="flex items-center gap-2 text-ink-soft">
        <ReelSpinner className="size-5" /> {loading}
      </p>
    );
  }
  if (list.days.length === 0) return <p className="text-ink-soft">{empty}</p>;
  return (
    <ul className="flex flex-col gap-2">
      {list.days.map((d) => (
        <li key={d.date}>
          <Link
            href={d.href}
            className="flex min-h-14 items-center gap-4 rounded-[10px] bg-surface px-4 ring-1 ring-ink/15 hover:ring-ink"
          >
            <span className="w-14 font-display text-2xl font-[850] leading-none">{d.number ? `#${d.number}` : ""}</span>
            <span className="flex-1 text-ink-soft">{d.date === list.today ? "Today" : shortDate(d.date)}</span>
            <span className="font-condensed text-[15px] font-bold">
              {d.mark} <span aria-hidden="true">→</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
