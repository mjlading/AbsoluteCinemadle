import "server-only";

import { z } from "zod";

import { RULES } from "@/config/rules";
import { getBoard as getCastingBoard } from "@/lib/casting-call/source";
import { getCollagePuzzle } from "@/lib/collage/source";
import { isPlayableDate } from "@/lib/dates";
import { titleMatches } from "@/lib/game/match";
import { errorResponse, parseJsonBody } from "@/lib/http";
import { getBoard as getRatingsBoard } from "@/lib/ratings-cliff/source";
import { getMovieWithCast } from "@/lib/tmdb/cached";
import { replayCastingCall, replayCloseUps, replayRatingsCliff } from "./replay";
import { placementBars, ticketForScore } from "./results";
import { clientIp, recordResult, scoreCounts } from "./store";
import type { Placement } from "./types";

const noStore = { "Cache-Control": "no-store" };

/** A browser's token: random, made by the client, long enough not to guess. */
const Token = z.string().regex(/^[A-Za-z0-9_-]{22,64}$/, "Bad token.");

const Moves = z.discriminatedUnion("game", [
  z.object({
    game: z.literal("close-ups"),
    guesses: z
      .array(z.object({ text: z.string().max(200), tmdbId: z.number().int().positive().optional() }).nullable())
      .max(RULES.closeUps.maxGuesses),
  }),
  z.object({
    game: z.literal("casting-call"),
    films: z.array(z.number().int().positive()).max(RULES.castingCall.maxGuesses),
    timedOut: z.boolean(),
  }),
  z.object({
    game: z.literal("ratings-cliff"),
    picks: z.array(z.string().min(1).max(32)).max(RULES.ratingsCliff.rounds),
  }),
]);

const SubmitBody = z.object({
  boardId: z.string().min(1).max(64),
  token: Token,
  moves: Moves,
});

/** `par` matters only to Casting call: the board's fewest films to clear it. */
type Replayed = { date: string; score: number | null; par?: number } | null;

/** The board the moves were played on, and the score they make there; null when there is no such board. */
async function replay(boardId: string, moves: z.infer<typeof Moves>): Promise<Replayed> {
  switch (moves.game) {
    case "close-ups": {
      const puzzle = await getCollagePuzzle(boardId);
      if (!puzzle?.date) return null;
      const { answer } = puzzle;
      const isRight = (text: string, tmdbId?: number) =>
        tmdbId === answer.tmdbId || titleMatches(text, [answer.title, answer.originalTitle]);
      return { date: puzzle.date, score: replayCloseUps(moves.guesses, isRight) };
    }
    case "casting-call": {
      const board = await getCastingBoard(boardId);
      if (!board) return null;
      if (new Set(moves.films).size !== moves.films.length) return { date: board.date, score: null };
      const films = await Promise.all(moves.films.map((id) => getMovieWithCast(id)));
      const faces = films.map((film) => {
        const cast = new Set(film.cast.map((c) => c.personId));
        return board.personIds.flatMap((personId, i) => (cast.has(personId) ? [String(i)] : []));
      });
      return {
        date: board.date,
        score: replayCastingCall(faces, moves.timedOut, board.personIds.length),
        par: board.groups.length,
      };
    }
    case "ratings-cliff": {
      const board = await getRatingsBoard(boardId);
      if (!board) return null;
      return {
        date: board.date,
        score: replayRatingsCliff(
          moves.picks,
          board.rounds.map((r) => r.answer),
        ),
      };
    }
  }
}

/**
 * Replays a finished game on the server, records it for this browser (the first one each day
 * counts; none past the network's hourly limit), and answers with how everyone who played that day did.
 */
export async function placementResponse(request: Request): Promise<Response> {
  const body = await parseJsonBody(request, SubmitBody);
  if (body instanceof Response) return body;
  let replayed: Replayed;
  try {
    replayed = await replay(body.boardId, body.moves);
  } catch (error) {
    console.error("Placement replay failed", error);
    return errorResponse(502, "That result couldn't be checked right now.");
  }
  if (!replayed || !isPlayableDate(replayed.date)) return errorResponse(404, "There is no such board.");
  if (replayed.score === null) return errorResponse(400, "That game isn't finished.");
  const { game } = body.moves;
  const outcome = await recordResult({
    game,
    date: replayed.date,
    token: body.token,
    ip: clientIp(request),
    score: replayed.score,
  });
  const counts = await scoreCounts(game, replayed.date);
  // Over the network's limit the game isn't saved, but the player still sees where it would place.
  if (!outcome.saved) counts.set(outcome.mine, (counts.get(outcome.mine) ?? 0) + 1);
  const placement: Placement = {
    bars: placementBars(game, counts, replayed.par),
    mine: ticketForScore(game, outcome.mine, replayed.par),
  };
  return Response.json(placement, { headers: noStore });
}
