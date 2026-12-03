import { RULES } from "@/config/rules";
import { POINTS } from "@/config/scoring";
import { castingCallScore } from "./replay";
import type { PlacementBar, PlacementGame } from "./types";

/*
 * The placement chart's bars: every result a game can end with, best first, each
 * with the score the server stores for it. Built from the rules and point values,
 * so the chart follows them when they change.
 */

type Result = Omit<PlacementBar, "count">;

function closeUps(): Result[] {
  const { start, perMissOrSkip, firstClueBonus } = POINTS.closeUps;
  const clues = Array.from({ length: RULES.closeUps.keywordsPerPuzzle }, (_, round) => ({
    score: start + perMissOrSkip * round + (round === 0 ? firstClueBonus : 0),
    label: `Clue ${round + 1}`,
  }));
  return [...clues, { score: 0, label: "Missed" }];
}

function castingCall(): Result[] {
  const { faceCount, maxGuesses } = RULES.castingCall;
  const wins = Array.from({ length: maxGuesses }, (_, i) => ({
    score: castingCallScore(faceCount, true, i + 1),
    label: `${faceCount}/${faceCount} in ${i + 1}`,
  }));
  const losses = Array.from({ length: faceCount }, (_, i) => {
    const crossed = faceCount - 1 - i;
    return { score: castingCallScore(crossed, false, maxGuesses), label: `${crossed}/${faceCount}` };
  });
  return [...wins, ...losses];
}

function ratingsCliff(): Result[] {
  const { rounds } = RULES.ratingsCliff;
  return Array.from({ length: rounds + 1 }, (_, i) => {
    const right = rounds - i;
    return { score: right * POINTS.ratingsCliff.perCorrect, label: `${right}/${rounds}` };
  });
}

const RESULTS: Record<PlacementGame, () => Result[]> = {
  "close-ups": closeUps,
  "casting-call": castingCall,
  "ratings-cliff": ratingsCliff,
};

/** Every result `game` can end with, best first, as empty bars. */
export const placementResults = (game: PlacementGame): Result[] => RESULTS[game]();

/** The chart's bars from how many players got each score; scores no result has are left out. */
export function placementBars(game: PlacementGame, counts: ReadonlyMap<number, number>): PlacementBar[] {
  return placementResults(game).map((r) => ({ ...r, count: counts.get(r.score) ?? 0 }));
}

/** The line under the chart: how this player's score compares with everyone else's that day. */
export function placementLine(bars: readonly PlacementBar[], mine: number): string {
  let lower = 0;
  let others = -1; // the player is counted in their own bar
  for (const bar of bars) {
    others += bar.count;
    if (bar.score < mine) lower += bar.count;
  }
  const same = (bars.find((b) => b.score === mine)?.count ?? 1) - 1;
  if (others <= 0) return "You're the first to finish this one.";
  if (same === others) return "Same as everyone else so far.";
  // Floored, so "100%" means every other player did worse; at least 1% once anyone did.
  const percent = lower === 0 ? 0 : Math.max(1, Math.floor((lower / others) * 100));
  return `Better than ${percent}% of players`;
}
