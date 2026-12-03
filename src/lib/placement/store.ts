import "server-only";

import { createHash } from "node:crypto";

import { and, count, eq, gt, sql } from "drizzle-orm";

import { db } from "@/db/client";
import { dailyResults } from "@/db/schema";
import type { PlacementGame } from "./types";

/** New results one IP may record per hour; a group of friends behind one office router stays well under it. */
export const SUBMISSIONS_PER_HOUR = 60;

export const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

/** The sender's IP as Vercel passes it on, or "unknown" locally. */
export function clientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
}

/** The score that counts for this browser, and whether it is in the database (not when the network was over its limit). */
export type RecordOutcome = { mine: number; saved: boolean };

/**
 * Records a replayed score for this browser's token, unless it already has one for the day:
 * the first game a browser finishes is the one that counts.
 */
export async function recordResult(input: {
  game: PlacementGame;
  date: string;
  token: string;
  ip: string;
  score: number;
}): Promise<RecordOutcome> {
  const tokenHash = sha256(input.token);
  const ipHash = sha256(`leaderboard:${input.ip}`); // the prefix the named leaderboard used, so its rows still count
  const sameDay = and(
    eq(dailyResults.game, input.game),
    eq(dailyResults.date, input.date),
    eq(dailyResults.tokenHash, tokenHash),
  );
  return db().transaction(async (tx) => {
    const [existing] = await tx.select({ score: dailyResults.score }).from(dailyResults).where(sameDay);
    if (existing) return { mine: existing.score, saved: true };

    const [{ recent }] = await tx
      .select({ recent: count() })
      .from(dailyResults)
      .where(and(eq(dailyResults.ipHash, ipHash), gt(dailyResults.createdAt, sql`now() - interval '1 hour'`)));
    if (recent >= SUBMISSIONS_PER_HOUR) return { mine: input.score, saved: false };

    await tx
      .insert(dailyResults)
      .values({ game: input.game, date: input.date, tokenHash, score: input.score, ipHash })
      .onConflictDoNothing();
    // A second tab may have recorded the day between the check and the insert: its score counts.
    const [stored] = await tx.select({ score: dailyResults.score }).from(dailyResults).where(sameDay);
    return { mine: stored.score, saved: true };
  });
}

/** How many players got each score in one daily. */
export async function scoreCounts(game: PlacementGame, date: string): Promise<Map<number, number>> {
  const rows = await db()
    .select({ score: dailyResults.score, players: count() })
    .from(dailyResults)
    .where(and(eq(dailyResults.game, game), eq(dailyResults.date, date)))
    .groupBy(dailyResults.score);
  return new Map(rows.map((r) => [r.score, r.players]));
}
