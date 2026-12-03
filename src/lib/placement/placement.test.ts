import { describe, expect, it } from "vitest";

import { replayCastingCall, replayCloseUps, replayRatingsCliff } from "./replay";
import { placementBars, placementLine, placementResults } from "./results";
import { PLACEMENT_GAMES, type PlacementBar } from "./types";

describe("replay", () => {
  it("scores each game from its moves with the server's own checks, and refuses unfinished games", () => {
    const isRight = (text: string) => text === "Heat";
    expect(replayCloseUps([null, { text: "Heat" }], isRight)).toBe(3);
    expect(replayCloseUps([{ text: "Ronin" }], isRight)).toBeNull();

    const crossedInThree = [
      ["0", "1", "2"],
      ["3", "4", "5"],
      ["6", "7"],
    ];
    expect(replayCastingCall(crossedInThree, false, 8)).toBe(11);
    expect(replayCastingCall([["0"]], true, 8)).toBe(1);
    expect(replayCastingCall([["0"]], false, 8)).toBeNull();

    expect(replayRatingsCliff(["a", "b", "x"], ["a", "b", "c"])).toBe(2);
    expect(replayRatingsCliff(["a"], ["a", "b"])).toBeNull();
  });
});

describe("placement bars", () => {
  it("has one bar per result, best first, each with its own score", () => {
    for (const game of PLACEMENT_GAMES) {
      const scores = placementResults(game).map((r) => r.score);
      expect(new Set(scores).size, game).toBe(scores.length);
      expect(scores, game).toEqual([...scores].sort((a, b) => b - a));
    }
    expect(placementResults("close-ups").map((r) => r.label)).toEqual([
      "Clue 1",
      "Clue 2",
      "Clue 3",
      "Clue 4",
      "Missed",
    ]);
    const castingLabels = placementResults("casting-call").map((r) => r.label);
    expect(castingLabels.slice(0, 2)).toEqual(["8/8 in 1", "8/8 in 2"]);
    expect(castingLabels.slice(-2)).toEqual(["1/8", "0/8"]);
    expect(castingLabels).toHaveLength(14);
  });

  it("matches what replaying a game scores", () => {
    const byLabel = (game: "close-ups" | "casting-call", label: string) =>
      placementResults(game).find((r) => r.label === label)?.score;
    expect(byLabel("close-ups", "Clue 2")).toBe(replayCloseUps([null, { text: "x" }], () => true));
    expect(byLabel("close-ups", "Missed")).toBe(replayCloseUps([null, null, null, null], () => true));
    expect(byLabel("casting-call", "8/8 in 3")).toBe(
      replayCastingCall(
        [
          ["0", "1", "2"],
          ["3", "4", "5"],
          ["6", "7"],
        ],
        false,
        8,
      ),
    );
    expect(byLabel("casting-call", "2/8")).toBe(replayCastingCall([["0", "1"]], true, 8));
  });

  it("counts players into the bars, leaving the rest empty", () => {
    const bars = placementBars(
      "ratings-cliff",
      new Map([
        [5, 3],
        [2, 1],
        [0, 4],
      ]),
    );
    expect(bars.map((b) => [b.label, b.count])).toEqual([
      ["5/5", 3],
      ["4/5", 0],
      ["3/5", 0],
      ["2/5", 1],
      ["1/5", 0],
      ["0/5", 4],
    ]);
  });
});

describe("placement line", () => {
  const bars = (counts: Record<number, number>): PlacementBar[] =>
    placementBars("ratings-cliff", new Map(Object.entries(counts).map(([s, n]) => [Number(s), n])));

  it("says how many other players did worse, floored", () => {
    // Me at 4 among 7 others: 5 lower (3 + 2), 1 the same, 1 higher.
    expect(placementLine(bars({ 5: 1, 4: 2, 2: 3, 0: 2 }), 4)).toBe("Better than 71% of players");
    expect(placementLine(bars({ 5: 1, 0: 9 }), 5)).toBe("Better than 100% of players");
    expect(placementLine(bars({ 5: 9, 0: 1 }), 0)).toBe("Better than 0% of players");
    // One lower player among many still shows as some.
    expect(placementLine(bars({ 5: 300, 3: 1, 1: 1 }), 3)).toBe("Better than 1% of players");
  });

  it("has its own words for the first player and for a tie with everyone", () => {
    expect(placementLine(bars({ 3: 1 }), 3)).toBe("You're the first to finish this one.");
    expect(placementLine(bars({ 5: 4 }), 5)).toBe("Same as everyone else so far.");
  });
});
