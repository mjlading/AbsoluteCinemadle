import { RULES } from "@/config/rules";
import { ticketFor, ticketShareText } from "@/lib/game/tickets";
import type { CastingGuessResult, FoundFace } from "./types";

export type CastingStatus = "ready" | "playing" | "won" | "lost";

export interface CastingCallState {
  status: CastingStatus;
  /** Every film guessed, in order, with the faces it crossed out (new or not). */
  guesses: { film: CastingGuessResult["film"]; faceIds: string[] }[];
  /** Every face's name, once the player has pressed Start. */
  names: Record<string, string>;
  /** Faces crossed out, in the order they were found. */
  crossed: string[];
  /** When the bar runs out, in epoch ms, so a reload can't refill it; null before Start. */
  deadline: number | null;
  /** The game was lost to the clock, not by running out of guesses. */
  timedOut: boolean;
  /** The board's fewest films to clear it, which sets the ticket; kept from Start (games saved before tickets lack it). */
  par?: number;
}

export type CastingCallAction =
  | { type: "start"; now: number; faces: FoundFace[]; par?: number }
  /** `now` is when the film was submitted, so time spent checking it isn't charged to the player. */
  | { type: "guess"; now: number; result: CastingGuessResult }
  | { type: "timeUp" };

const TIME_LIMIT_MS = RULES.castingCall.timeLimitSeconds * 1000;

export const initialCastingCallState = (): CastingCallState => ({
  status: "ready",
  guesses: [],
  names: {},
  crossed: [],
  deadline: null,
  timedOut: false,
});

export function castingCallReducer(faceCount: number = RULES.castingCall.faceCount) {
  return (state: CastingCallState, action: CastingCallAction): CastingCallState => {
    switch (action.type) {
      case "start": {
        if (state.status !== "ready") return state;
        const names = Object.fromEntries(action.faces.map((f) => [f.faceId, f.name]));
        return { ...state, status: "playing", names, deadline: action.now + TIME_LIMIT_MS, par: action.par };
      }
      case "timeUp":
        return state.status === "playing" ? { ...state, status: "lost", timedOut: true } : state;
      case "guess": {
        const { film, found } = action.result;
        if (state.status !== "playing" || alreadyGuessed(state, film.tmdbId)) return state;
        const crossed = [...state.crossed];
        for (const face of found) {
          if (!crossed.includes(face.faceId)) crossed.push(face.faceId);
        }
        const guesses = [...state.guesses, { film, faceIds: found.map((f) => f.faceId) }];
        const status: CastingStatus =
          crossed.length >= faceCount ? "won" : guesses.length >= RULES.castingCall.maxGuesses ? "lost" : "playing";
        // Any film with someone from the board refills the bar, even if they were already crossed out.
        const deadline = found.length > 0 ? action.now + TIME_LIMIT_MS : state.deadline;
        return { ...state, status, guesses, crossed, deadline };
      }
    }
  };
}

export const alreadyGuessed = (state: CastingCallState, tmdbId: number) =>
  state.guesses.some((g) => g.film.tmdbId === tmdbId);

/** The ticket a win earns: gold in par (the board's fewest films), a tier down per guess over it; none for a loss or without a par. */
export const castingTicket = (state: CastingCallState, par: number | undefined = state.par) =>
  ticketFor(state.status === "won" && par ? state.guesses.length - par : null);

export const guessesLeft = (state: CastingCallState) => RULES.castingCall.maxGuesses - state.guesses.length;

/** Milliseconds left on the bar; a full bar before Start. */
export function msLeft(state: CastingCallState, now: number): number {
  if (state.deadline === null) return TIME_LIMIT_MS;
  return Math.max(0, Math.min(TIME_LIMIT_MS, state.deadline - now));
}

/** Faces a guess crossed out for the first time. */
export function newlyCrossed(state: CastingCallState, guessIndex: number): string[] {
  const before = new Set(state.guesses.slice(0, guessIndex).flatMap((g) => g.faceIds));
  return (state.guesses[guessIndex]?.faceIds ?? []).filter((id) => !before.has(id));
}

/**
 * The share text: the day's title and ticket, then one row per film, as wide as the board has
 * faces, that builds up as Wordle's does: a green square for every actor crossed out so far, and
 * the grey of an unused square for the rest. A film that crossed out nobody new repeats the row above it.
 */
export function castingShareText(
  title: string,
  state: CastingCallState,
  faceCount: number = RULES.castingCall.faceCount,
  par: number | undefined = state.par,
): string {
  let crossed = 0;
  const rows = state.guesses.map((_, i) => {
    crossed += newlyCrossed(state, i).length;
    return "🟩".repeat(crossed) + "⬛".repeat(Math.max(0, faceCount - crossed));
  });
  return `${title} ${ticketShareText(castingTicket(state, par))}\n${rows.join("\n")}`;
}
