import { request } from "@/lib/game/api";
import { readJson, writeJson } from "@/lib/game/storage";
import type { Placement } from "./types";

/*
 * The browser's side of the placement chart. With no accounts, a browser is the
 * random token it made the first time it finished a daily; the server keeps one
 * result per token per daily.
 */

// The named leaderboard's key: browsers that posted there keep their token, so their results still count once.
const TOKEN_KEY = "leaderboard:token";
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{22,64}$/;

/** This browser's token, made on first use. */
function browserToken(): string {
  const stored = readJson<string>(TOKEN_KEY);
  if (stored && TOKEN_PATTERN.test(stored)) return stored;
  const bytes = crypto.getRandomValues(new Uint8Array(24));
  const token = btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
  writeJson(TOKEN_KEY, token);
  return token;
}

/** What the server needs to replay a game: the moves, never a score. */
export type PlacementMoves =
  | { game: "close-ups"; guesses: ({ text: string; tmdbId?: number } | null)[] }
  | { game: "casting-call"; films: number[]; timedOut: boolean }
  | { game: "ratings-cliff"; picks: string[] };

/** Records this finished game (once per browser and day) and fetches how everyone did. */
export const fetchPlacement = (boardId: string, moves: PlacementMoves) =>
  request<Placement>("/api/placement", {
    method: "POST",
    body: JSON.stringify({ boardId, token: browserToken(), moves }),
  });
