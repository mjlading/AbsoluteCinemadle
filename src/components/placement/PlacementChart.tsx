"use client";

import { useEffect, useState } from "react";

import { fetchPlacement, type PlacementMoves } from "@/lib/placement/client";
import { placementLine, placementResults } from "@/lib/placement/results";
import type { Placement } from "@/lib/placement/types";

/**
 * Once a daily is over: one bar per result the game can end with, best first, sized by how many
 * players ended there, with this player's own bar marked, and how they did against everyone else.
 * Finishing records the game (the server replays the moves); there are no names.
 * Its height is fixed by the game alone, before and after the counts arrive (Close-Ups' layout counts on it).
 */
export function PlacementChart({
  boardId,
  moves,
  className = "",
}: {
  boardId: string;
  moves: PlacementMoves;
  className?: string;
}) {
  const [placement, setPlacement] = useState<Placement | null>(null);
  const [failed, setFailed] = useState(false);
  const movesKey = JSON.stringify(moves);

  useEffect(() => {
    let cancelled = false;
    fetchPlacement(boardId, JSON.parse(movesKey) as PlacementMoves).then(
      (loaded) => !cancelled && setPlacement(loaded),
      () => !cancelled && setFailed(true),
    );
    return () => {
      cancelled = true;
    };
  }, [boardId, movesKey]);

  // Until the counts arrive, the empty bars hold the chart's place.
  const bars = placement?.bars ?? placementResults(moves.game).map((r) => ({ ...r, count: 0 }));
  const players = bars.reduce((sum, b) => sum + b.count, 0);
  const most = Math.max(1, ...bars.map((b) => b.count));
  const caption = "font-condensed text-xs font-extrabold uppercase leading-none tracking-[0.08em] text-ink-soft";

  return (
    <section aria-labelledby="placement-heading" className={className}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="placement-heading" className={caption}>
          How everyone did
        </h2>
        {placement && (
          <p className={caption}>
            {players} {players === 1 ? "player" : "players"}
          </p>
        )}
      </div>
      <p aria-live="polite" className="mt-1.5 h-[22px] font-display text-[22px] font-[900] leading-none">
        {failed ? (
          <span className="font-sans text-sm font-semibold text-ink-soft">Couldn&apos;t load how everyone did.</span>
        ) : placement ? (
          placementLine(placement.bars, placement.mine)
        ) : (
          <span className="sr-only">Loading…</span>
        )}
      </p>
      <ol
        aria-label="Results, best first"
        className={`mt-2.5 flex flex-col gap-[3px] ${failed ? "invisible" : ""}`}
        aria-hidden={failed || undefined}
      >
        {bars.map((bar) => {
          const mine = placement?.mine === bar.score;
          return (
            <li key={bar.score} className="flex h-[14px] items-center gap-2 text-xs leading-none">
              <span
                className={`w-16 shrink-0 tabular-nums ${mine ? "font-extrabold text-ink" : "font-semibold text-ink-soft"}`}
              >
                {bar.label}
              </span>
              <span className="flex h-full min-w-0 flex-1 items-center gap-1.5">
                <span
                  aria-hidden="true"
                  data-mine={mine || undefined}
                  style={{ width: `calc((100% - 4rem) * ${bar.count / most})` }}
                  className={`h-full shrink-0 rounded-r-[4px] motion-safe:transition-[width] motion-safe:duration-500 ${
                    mine ? "bg-marker" : "bg-ink/15"
                  }`}
                />
                <span className={`tabular-nums ${mine ? "font-extrabold" : "text-ink-soft"}`}>
                  {placement ? bar.count : ""}
                  <span className="sr-only">{bar.count === 1 ? " player" : " players"}</span>
                </span>
                {mine && (
                  <span className="font-condensed text-[11px] font-extrabold uppercase tracking-[0.08em]">You</span>
                )}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
