"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

import { ResultActions } from "@/components/game/ResultActions";
import { TicketStub } from "@/components/game/Ticket";
import { PlacementChart } from "@/components/placement/PlacementChart";
import { SITE } from "@/config/site";
import { collageTicket, currentRound, isFirstClueWin, type CollageState } from "@/lib/collage/state";
import { closeUpsTitle } from "@/lib/collage/day";
import type { PublicCollagePuzzle } from "@/lib/collage/types";
import { ticketShareText } from "@/lib/game/tickets";
import { closeUpsDays } from "./days";

/** The share text: the day's number and ticket, then one square per keyword (used, solved, not reached). */
export function collageShareText(puzzle: PublicCollagePuzzle, state: CollageState): string {
  const round = currentRound(state);
  const squares = puzzle.keywords
    .map((_, i) => (state.status !== "won" || i < round ? "🟥" : i === round ? "🟩" : "⬛"))
    .join("");
  return `${closeUpsTitle(puzzle.date)} ${ticketShareText(collageTicket(state))}\n${squares}`;
}

/** Takes the guess row's place once the game is over: the film, the ticket, Share and the way on. */
export function ResultPanel({ puzzle, state }: { puzzle: PublicCollagePuzzle; state: CollageState }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const { answer } = state;
  const won = state.status === "won";
  const firstClue = isFirstClueWin(state);

  // The guess box this replaces had focus, so focus moves to the film's name.
  useEffect(() => headingRef.current?.focus({ preventScroll: true }), []);

  return (
    <section aria-labelledby="closeups-result" className="closeups-rise flex flex-col gap-3">
      <div className="flex items-center gap-3">
        {answer?.posterUrl ? (
          <Image
            src={answer.posterUrl}
            alt=""
            width={46}
            height={69}
            unoptimized
            className="h-[69px] w-[46px] shrink-0 rounded-[4px] object-cover shadow-[0_6px_14px_-6px_rgb(0_0_0/0.6)]"
          />
        ) : (
          <span aria-hidden="true" className="h-[69px] w-[46px] shrink-0 rounded-[4px] bg-ink/10" />
        )}
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold leading-none text-ink-soft">
            {won ? (firstClue ? "First clue!" : "Got it") : "It was"}
          </p>
          <h2
            id="closeups-result"
            ref={headingRef}
            tabIndex={-1}
            className="mt-1.5 line-clamp-2 font-display text-2xl font-[900] leading-[0.95] text-balance"
          >
            {answer?.title ?? "…"}
          </h2>
          {answer?.year && <p className="mt-1 text-sm font-semibold leading-none text-ink-soft">{answer.year}</p>}
        </div>
        <TicketStub ticket={collageTicket(state)} />
      </div>
      <ResultActions
        shareText={() => collageShareText(puzzle, state)}
        days={closeUpsDays}
        current={puzzle.date}
        archiveHref={SITE.games.closeUpsArchive}
      />
      {puzzle.date && (
        <PlacementChart
          boardId={puzzle.id}
          moves={{
            game: "close-ups",
            guesses: state.guesses.map((g) => (g.text === null ? null : { text: g.text, tmdbId: g.tmdbId })),
          }}
        />
      )}
    </section>
  );
}
