"use client";

import { useEffect, useState } from "react";

import { fetchPlacement, type PlacementMoves } from "@/lib/placement/client";
import { TICKET_RESULTS, ticketName } from "@/lib/game/tickets";
import type { Placement } from "@/lib/placement/types";
import { TICKET_LOOK, TicketStub } from "@/components/game/Ticket";

/**
 * Once a daily is over: one bar per ticket, best first, then one for none, in the ticket's colour and
 * sized by how many players ended there, with this player's own bar marked. No headings or sentences:
 * the bars say it.
 * Finishing records the game (the server replays the moves); there are no names.
 * Its height is fixed by the game alone, before and after the counts arrive (CloseUps' layout counts on it).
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
  const bars = placement?.bars ?? TICKET_RESULTS.map((ticket) => ({ ticket, count: 0 }));
  const most = Math.max(1, ...bars.map((b) => b.count));

  return (
    <section aria-label="How everyone did" className={className}>
      <ol
        aria-label="Tickets, best first"
        className={`flex flex-col gap-1 ${failed ? "invisible" : ""}`}
        aria-hidden={failed || undefined}
      >
        {bars.map((bar) => {
          const mine = placement !== null && placement.mine === bar.ticket;
          return (
            <li key={bar.ticket ?? "none"} className="flex h-[18px] items-center gap-2.5 text-xs leading-none">
              <TicketStub ticket={bar.ticket} size="sm" decorative />
              <span className="sr-only">{ticketName(bar.ticket)}: </span>
              <span className="flex h-full min-w-0 flex-1 items-center gap-1.5">
                <span
                  aria-hidden="true"
                  data-mine={mine || undefined}
                  style={{
                    width: `calc((100% - 3.5rem) * ${bar.count / most})`,
                    background: bar.ticket ? TICKET_LOOK[bar.ticket].face : undefined,
                  }}
                  className={`h-3 shrink-0 rounded-full motion-safe:transition-[width] motion-safe:duration-500 ${
                    bar.ticket ? "" : "bg-ink/15"
                  } ${mine ? "" : "opacity-80"}`}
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
