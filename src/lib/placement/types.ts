import type { Ticket } from "@/lib/game/tickets";

export const PLACEMENT_GAMES = ["close-ups", "casting-call", "ratings-cliff"] as const;
export type PlacementGame = (typeof PLACEMENT_GAMES)[number];

/** A replayed game: its score, which picks its bar in the chart. */
export interface ReplayedResult {
  score: number;
  won: boolean;
}

/** One bar of the chart: a ticket (null for none), and how many players ended with it. */
export interface PlacementBar {
  ticket: Ticket | null;
  count: number;
}

/** How everyone who played one daily did, best ticket first, and this browser's own ticket. */
export interface Placement {
  bars: PlacementBar[];
  /** This browser's ticket: from the first game it finished that day. */
  mine: Ticket | null;
}
