import { RULES } from "@/config/rules";
import { POINTS } from "@/config/scoring";
import { castingCallReducer, initialCastingCallState } from "@/lib/casting-call/state";
import { collageReducer, collageScore, initialCollageState } from "@/lib/collage/state";

/*
 * Each game's score rebuilt from the player's moves, with every move judged
 * again by the server's own check. A client can only send what it played; the
 * score is never taken from it. Each function returns null for a game that isn't over.
 */

/** Close-Ups: the guesses in order (null for a skip); `isRight` is the server's guess check. */
export function replayCloseUps(
  guesses: readonly ({ text: string; tmdbId?: number } | null)[],
  isRight: (text: string, tmdbId?: number) => boolean,
): number | null {
  let state = initialCollageState();
  for (const g of guesses) {
    if (state.status !== "playing") return null; // moves after the end: not a game the client could have played
    state =
      g === null
        ? collageReducer(state, { type: "skip" })
        : collageReducer(state, { type: "guess", text: g.text, correct: isRight(g.text, g.tmdbId) });
  }
  return state.status === "playing" ? null : collageScore(state);
}

/** Casting call's score: a point per actor crossed out, and on a win one more per guess left over. */
export function castingCallScore(crossed: number, won: boolean, guessesUsed: number): number {
  const { perFace, perGuessLeftOnWin } = POINTS.castingCall;
  return crossed * perFace + (won ? (RULES.castingCall.maxGuesses - guessesUsed) * perGuessLeftOnWin : 0);
}

/**
 * Casting call: the faces (board positions) each guessed film crossed out, in order, as the
 * server found them. The clock can't be checked afterwards, so a loss to it is taken on trust:
 * it can only lower a result.
 */
export function replayCastingCall(
  filmFaces: readonly string[][],
  timedOut: boolean,
  faceCount: number = RULES.castingCall.faceCount,
): number | null {
  const reduce = castingCallReducer(faceCount);
  let state = reduce(initialCastingCallState(), { type: "start", now: 0, faces: [] });
  filmFaces.forEach((faces, i) => {
    if (state.status !== "playing") return;
    state = reduce(state, {
      type: "guess",
      now: 0,
      result: { film: { tmdbId: i + 1, title: "", year: null }, found: faces.map((faceId) => ({ faceId, name: "" })) },
    });
  });
  if (state.status === "playing" && timedOut) state = reduce(state, { type: "timeUp" });
  if (state.status === "playing") return null;
  return castingCallScore(state.crossed.length, state.status === "won", state.guesses.length);
}

/** Ratings Cliff: the option picked in each round, against each round's right option. */
export function replayRatingsCliff(picks: readonly string[], answers: readonly string[]): number | null {
  if (picks.length !== answers.length) return null;
  return picks.filter((p, i) => p === answers[i]).length * POINTS.ratingsCliff.perCorrect;
}
