import { RULES } from "@/config/rules";
import { POINTS } from "@/config/scoring";
import { TICKET_RESULTS, ticketFor, ticketRank, type Ticket } from "@/lib/game/tickets";
import { castingCallScore } from "./replay";
import type { PlacementBar, PlacementGame } from "./types";

/*
 * The placement chart's bars are the tickets. The server stores a score per game; here
 * every result a game can end with, best first, is listed with its score and the ticket
 * it earns. Built from the rules and point values, so the chart follows them when they change.
 */

interface Result {
  score: number;
  /** Spoiler-free, e.g. "Clue 2", "8/8 in 5", "4/5". */
  label: string;
  ticket: Ticket | null;
}

function closeUps(): Result[] {
  const { start, perMissOrSkip, firstClueBonus } = POINTS.closeUps;
  const clues = Array.from({ length: RULES.closeUps.keywordsPerPuzzle }, (_, round) => ({
    score: start + perMissOrSkip * round + (round === 0 ? firstClueBonus : 0),
    label: `Clue ${round + 1}`,
    ticket: ticketFor(round),
  }));
  return [...clues, { score: 0, label: "Missed", ticket: null }];
}

/** `par` is the board's fewest films to clear it; each guess over it costs a ticket tier. */
function castingCall(par: number): Result[] {
  const { faceCount, maxGuesses } = RULES.castingCall;
  const wins = Array.from({ length: maxGuesses }, (_, i) => ({
    score: castingCallScore(faceCount, true, i + 1),
    label: `${faceCount}/${faceCount} in ${i + 1}`,
    ticket: ticketFor(i + 1 - par),
  }));
  const losses = Array.from({ length: faceCount }, (_, i) => {
    const crossed = faceCount - 1 - i;
    return { score: castingCallScore(crossed, false, maxGuesses), label: `${crossed}/${faceCount}`, ticket: null };
  });
  return [...wins, ...losses];
}

function ratingsCliff(): Result[] {
  const { rounds } = RULES.ratingsCliff;
  return Array.from({ length: rounds + 1 }, (_, i) => {
    const right = rounds - i;
    return { score: right * POINTS.ratingsCliff.perCorrect, label: `${right}/${rounds}`, ticket: ticketFor(i) };
  });
}

/**
 * Every result `game` can end with, best first, with its score and ticket. Only Casting call's
 * tickets depend on the board: `par` is its fewest films to clear (its number of groups).
 */
export function placementResults(game: PlacementGame, par: number = 0): Result[] {
  if (game === "casting-call") return castingCall(par);
  return game === "close-ups" ? closeUps() : ratingsCliff();
}

/** The ticket a stored score earns; none for a score no result has. */
export const ticketForScore = (game: PlacementGame, score: number, par?: number): Ticket | null =>
  placementResults(game, par).find((r) => r.score === score)?.ticket ?? null;

/** The chart's bars, one per ticket and one for none, from how many players got each score. */
export function placementBars(game: PlacementGame, counts: ReadonlyMap<number, number>, par?: number): PlacementBar[] {
  const bars = TICKET_RESULTS.map((ticket) => ({ ticket, count: 0 }));
  for (const [score, count] of counts) bars[ticketRank(ticketForScore(game, score, par))].count += count;
  return bars;
}

/** The line under the chart: how this player's ticket compares with everyone else's that day. */
export function placementLine(bars: readonly PlacementBar[], mine: Ticket | null): string {
  const rank = ticketRank(mine);
  let lower = 0;
  let others = -1; // the player is counted in their own bar
  for (const bar of bars) {
    others += bar.count;
    if (ticketRank(bar.ticket) > rank) lower += bar.count;
  }
  const same = (bars.find((b) => b.ticket === mine)?.count ?? 1) - 1;
  if (others <= 0) return "You're the first to finish this one.";
  if (same === others) return "Same as everyone else so far.";
  // Floored, so "100%" means every other player did worse; at least 1% once anyone did.
  const percent = lower === 0 ? 0 : Math.max(1, Math.floor((lower / others) * 100));
  return `Better than ${percent}% of players`;
}
