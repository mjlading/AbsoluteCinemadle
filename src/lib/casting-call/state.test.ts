import { describe, expect, it } from "vitest";

import { RULES } from "@/config/rules";
import {
  alreadyGuessed,
  castingCallReducer,
  castingShareText,
  guessesLeft,
  initialCastingCallState,
  msLeft,
  newlyCrossed,
  type CastingCallAction,
} from "./state";

const LIMIT = RULES.castingCall.timeLimitSeconds * 1000;
const reducer = castingCallReducer(4);
const faces = ["0", "1", "2", "3"].map((faceId) => ({ faceId, name: `Actor ${faceId}` }));
const start: CastingCallAction = { type: "start", now: 0, faces };
const play = (...actions: CastingCallAction[]) => actions.reduce(reducer, initialCastingCallState());
const guess = (tmdbId: number, ...faceIds: string[]): CastingCallAction => ({
  type: "guess",
  now: tmdbId * 1000,
  result: {
    film: { tmdbId, title: `Film ${tmdbId}`, year: null },
    found: faceIds.map((faceId) => ({ faceId, name: `Actor ${faceId}` })),
  },
});

describe("casting call state", () => {
  it("waits for Start, with no names and a full bar", () => {
    const state = play();
    expect(state.status).toBe("ready");
    expect(state.names).toEqual({});
    expect(msLeft(state, 123456)).toBe(LIMIT);
    expect(reducer(state, guess(1, "0"))).toBe(state);
  });

  it("names every face and starts the clock on Start", () => {
    const state = play(start);
    expect(state.status).toBe("playing");
    expect(state.names["3"]).toBe("Actor 3");
    expect(state.crossed).toEqual([]);
    expect(state.deadline).toBe(LIMIT);
  });

  it("crosses out the faces in each guessed film", () => {
    const state = play(start, guess(1, "0", "2"), guess(2, "2", "3"));
    expect(state.crossed).toEqual(["0", "2", "3"]);
    expect(newlyCrossed(state, 1)).toEqual(["3"]);
    expect(guessesLeft(state)).toBe(RULES.castingCall.maxGuesses - 2);
    expect(state.status).toBe("playing");
  });

  it("refills the bar for a film with someone from the board, counted from when it was submitted", () => {
    expect(play(start, guess(5, "0")).deadline).toBe(5000 + LIMIT);
  });

  it("refills the bar even when everyone in the film was already crossed out", () => {
    expect(play(start, guess(1, "0"), guess(9, "0")).deadline).toBe(9000 + LIMIT);
  });

  it("counts a film with nobody from the board as a guess and leaves the bar alone", () => {
    const state = play(start, guess(1));
    expect(state.guesses).toHaveLength(1);
    expect(state.crossed).toEqual([]);
    expect(state.deadline).toBe(LIMIT);
  });

  it("turns away a film already guessed, for free", () => {
    const once = play(start, guess(1, "0"));
    expect(alreadyGuessed(once, 1)).toBe(true);
    expect(reducer(once, guess(1, "0"))).toBe(once);
  });

  it("wins when every face is crossed out", () => {
    const state = play(start, guess(1, "0", "1"), guess(2, "2", "3"));
    expect(state.status).toBe("won");
    expect(reducer(state, guess(3, "0"))).toBe(state);
    expect(reducer(state, { type: "timeUp" })).toBe(state);
  });

  it("loses when the guesses run out, not to the clock", () => {
    const misses = Array.from({ length: RULES.castingCall.maxGuesses - 1 }, (_, i) => guess(10 + i));
    const lost = play(start, guess(1, "0"), ...misses);
    expect(lost.status).toBe("lost");
    expect(lost.timedOut).toBe(false);
    expect(lost.crossed).toEqual(["0"]);
  });

  it("loses when time runs out", () => {
    const lost = play(start, guess(1, "0"), { type: "timeUp" });
    expect(lost.status).toBe("lost");
    expect(lost.timedOut).toBe(true);
    expect(reducer(lost, guess(2, "1"))).toBe(lost);
  });

  it("reports the time left, never below zero", () => {
    const state = play(start);
    expect(msLeft(state, 1000)).toBe(LIMIT - 1000);
    expect(msLeft(state, LIMIT + 5000)).toBe(0);
  });

  it("shares the ticket (a tier down per guess over par) and a row per film that builds up: green for everyone crossed out so far", () => {
    // The second film crosses out nobody, and the third only someone already found: both repeat the row above.
    const won = play(start, guess(1, "0", "1"), guess(2), guess(3, "1"), guess(4, "2", "3"));
    expect(castingShareText("Casting call #6", won, 4, 2)).toBe(
      "Casting call #6 🥉 Bronze ticket\n🟩🟩⬛⬛\n🟩🟩⬛⬛\n🟩🟩⬛⬛\n🟩🟩🟩🟩",
    );
  });

  it("shares a loss as no ticket, with a full board's width unless told otherwise", () => {
    const lost = play(start, guess(1), guess(2, "0"), { type: "timeUp" });
    expect(castingShareText("Casting call #7", lost, 4)).toBe("Casting call #7 No ticket\n⬛⬛⬛⬛\n🟩⬛⬛⬛");
    expect(castingShareText("Casting call #7", lost)).toBe(
      "Casting call #7 No ticket\n⬛⬛⬛⬛⬛⬛⬛⬛\n🟩⬛⬛⬛⬛⬛⬛⬛",
    );
  });
});
