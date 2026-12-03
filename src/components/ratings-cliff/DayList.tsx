"use client";

import { DayList as GameDayList } from "@/components/game/DayList";
import { ratingsCliffDays } from "./days";

/** Every Ratings Cliff day so far, newest first, with how this device did on each. */
export function DayList() {
  return <GameDayList load={ratingsCliffDays} loading="Looking for days…" empty="No days yet. Today’s is the first." />;
}
