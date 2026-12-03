"use client";

import { DayList as GameDayList } from "@/components/game/DayList";
import { closeUpsDays } from "./days";

/** Every CloseUps puzzle so far, newest first, with how this device did on each. */
export function DayList() {
  return (
    <GameDayList
      load={closeUpsDays}
      loading="Looking for puzzles…"
      empty="No puzzles yet. The first one is coming soon."
    />
  );
}
