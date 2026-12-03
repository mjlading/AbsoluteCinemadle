export const PLACEMENT_GAMES = ["close-ups", "casting-call", "ratings-cliff"] as const;
export type PlacementGame = (typeof PLACEMENT_GAMES)[number];

/** A replayed game: its score, which picks its bar in the chart. */
export interface ReplayedResult {
  score: number;
  won: boolean;
}

/** One bar of the chart: a result a game can end with, and how many players ended there. */
export interface PlacementBar {
  score: number;
  /** Spoiler-free, e.g. "Clue 2", "8/8 in 5", "4/5". */
  label: string;
  count: number;
}

/** How everyone who played one daily did, best result first, and this browser's own result. */
export interface Placement {
  bars: PlacementBar[];
  /** This browser's score: the first game it finished that day. */
  mine: number;
}
