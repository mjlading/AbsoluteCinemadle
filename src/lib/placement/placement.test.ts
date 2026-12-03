import { describe, expect, it } from "vitest";

import { replayCastingCall, replayCloseUps, replayRatingsCliff } from "./replay";
import { placementBars, placementResults, ticketForScore } from "./results";
import { PLACEMENT_GAMES } from "./types";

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

  it("counts players into one bar per ticket, leaving the rest empty", () => {
    const bars = placementBars(
      "ratings-cliff",
      new Map([
        [5, 3],
        [2, 1],
        [0, 4],
      ]),
    );
    expect(bars.map((b) => [b.ticket, b.count])).toEqual([
      ["gold", 3],
      ["silver", 0],
      ["bronze", 0],
      ["wood", 1],
      [null, 4],
    ]);
  });
});

describe("tickets", () => {
  it("steps down a tier per clue in CloseUps and per series missed in Ratings Cliff", () => {
    expect(placementResults("close-ups").map((r) => r.ticket)).toEqual(["gold", "silver", "bronze", "wood", null]);
    expect(placementResults("ratings-cliff").map((r) => r.ticket)).toEqual([
      "gold",
      "silver",
      "bronze",
      "wood",
      null,
      null,
    ]);
  });

  it("counts Casting call's guesses over the board's par, and gives none for a loss", () => {
    const won = (par: number) => placementResults("casting-call", par).filter((r) => r.label.startsWith("8/8"));
    expect(won(3).map((r) => r.ticket)).toEqual([null, null, "gold", "silver", "bronze", "wood"]);
    expect(won(4).map((r) => r.ticket)).toEqual([null, null, null, "gold", "silver", "bronze"]);
    expect(placementResults("casting-call", 3).find((r) => r.label === "7/8")?.ticket).toBeNull();
    expect(
      ticketForScore(
        "casting-call",
        replayCastingCall(
          [
            ["0", "1", "2", "3"],
            ["4", "5", "6", "7"],
          ],
          false,
          8,
        )!,
        3,
      ),
    ).toBe(null);
  });
});
