"use client";

import { DayList as GameDayList } from "@/components/game/DayList";
import { castingCallDays } from "./days";

/** Every Casting call board so far, newest first, with how this device did on each. */
export function DayList() {
  return (
    <GameDayList load={castingCallDays} loading="Looking for boards…" empty="No boards yet. Today’s is the first." />
  );
}
